const net = require('net');
const { Observable } = require('rxjs');

class Tn3270 {
    constructor(host, port, model) {
        this.host = host;
        this.port = port;
        this.model = model;
        this.socket = new net.Socket();

        this.stream$ = new Observable(subscriber => {
            this.socket.connect(this.port, this.host, () => {
                console.log(`Connected to ${this.host}:${this.port}`);
            });

            this.socket.on('data', (data) => {
                subscriber.next(data);
            });

            this.socket.on('error', (err) => {
                subscriber.error(err);
            });

            this.socket.on('close', () => {
                subscriber.complete();
            });

            return () => {
                this.socket.destroy();
            };
        });
    }

    write(data) {
        this.socket.write(data);
    }
}

module.exports = { Tn3270 };
