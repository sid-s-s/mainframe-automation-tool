const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { Tn3270 } = require('./lib/tn3270-mock');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = 3001;

// Store active sessions
const sessions = new Map();

io.on('connection', (socket) => {
    console.log('Frontend connected:', socket.id);

    socket.on('connect_mainframe', ({ host, port, model }) => {
        console.log(`Connecting to ${host}:${port} (${model})...`);

        try {
            const tn = new Tn3270(host, port, model || 'IBM-3278-2');

            const subscription = tn.stream$.subscribe({
                next: (data) => {
                    // For Mock Mainframe, we assume ASCII. 
                    // In real world, we'd need EBCDIC -> ASCII conversion here if the lib doesn't do it.
                    // We send raw buffer to frontend, let frontend decide how to render (or just to string).
                    socket.emit('term_data', data);
                },
                error: (err) => {
                    console.error('TN3270 Error:', err);
                    socket.emit('term_error', err.message);
                },
                complete: () => {
                    console.log('TN3270 Disconnected');
                    socket.emit('term_disconnect');
                }
            });

            sessions.set(socket.id, { tn, subscription });
            socket.emit('term_connected');

        } catch (error) {
            console.error('Connection failed:', error);
            socket.emit('term_error', error.message);
        }
    });

    socket.on('term_write', (data) => {
        const session = sessions.get(socket.id);
        if (session && session.tn) {
            // data can be string or bytes
            session.tn.write(data);
        }
    });

    socket.on('disconnect', () => {
        console.log('Frontend disconnected:', socket.id);
        const session = sessions.get(socket.id);
        if (session) {
            session.subscription.unsubscribe();
            // tn3270 lib doesn't seem to have a 'disconnect' method exposed in the class?
            // It relies on stream completion or just dropping reference.
            sessions.delete(socket.id);
        }
    });
});

server.listen(PORT, () => {
    console.log(`API Server listening on port ${PORT}`);
});
