"use client";

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface TerminalViewerProps {
    socket: Socket | null;
}

export default function TerminalViewer({ socket }: TerminalViewerProps) {
    const [output, setOutput] = useState<string>('');
    const [connected, setConnected] = useState(false);
    const terminalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!socket) return;

        socket.on('connect', () => {
            console.log('Socket connected');
        });

        socket.on('term_connected', () => {
            setConnected(true);
            setOutput((prev) => prev + '\n>>> CONNECTED TO MAINFRAME <<<\n');
        });

        socket.on('term_data', (data: any) => {
            // Data might be ArrayBuffer or String.
            // For Mock, it's string (or buffer of string).
            let text = '';
            if (typeof data === 'string') {
                text = data;
            } else {
                text = new TextDecoder().decode(data);
            }
            setOutput((prev) => prev + text);

            // Auto-scroll
            if (terminalRef.current) {
                terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
            }
        });

        socket.on('term_disconnect', () => {
            setConnected(false);
            setOutput((prev) => prev + '\n>>> DISCONNECTED <<<\n');
        });

        return () => {
            socket.off('connect');
            socket.off('term_connected');
            socket.off('term_data');
            socket.off('term_disconnect');
        };
    }, [socket]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!socket || !connected) return;

        // Prevent default for some keys if needed
        // e.preventDefault(); 

        // Send key to backend
        // For Mock, we send the key character.
        // For Enter, we send \r\n
        if (e.key === 'Enter') {
            socket.emit('term_write', '\r\n');
        } else if (e.key === 'Backspace') {
            // Handle backspace if needed
        } else if (e.key.length === 1) {
            socket.emit('term_write', e.key);
        }
    };

    return (
        <div className="flex flex-col h-full border border-gray-700 rounded bg-black text-green-500 font-mono p-4">
            <div className="flex justify-between mb-2 border-b border-gray-800 pb-2">
                <span className="font-bold">TERMINAL VIEW</span>
                <span className={connected ? "text-green-400" : "text-red-400"}>
                    {connected ? "ONLINE" : "OFFLINE"}
                </span>
            </div>
            <div
                ref={terminalRef}
                className="flex-1 overflow-auto whitespace-pre-wrap outline-none"
                tabIndex={0}
                onKeyDown={handleKeyDown}
            >
                {output}
            </div>
            <div className="text-xs text-gray-500 mt-2">
                Click above to type.
            </div>
        </div>
    );
}
