"use client";

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import TerminalViewer from '../components/TerminalViewer';
import ScriptEditor from '../components/ScriptEditor';

export default function Home() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [host, setHost] = useState('localhost');
  const [port, setPort] = useState('2323');

  useEffect(() => {
    const newSocket = io('http://localhost:3001');
    setSocket(newSocket);
    return () => {
      newSocket.disconnect();
    };
  }, []);

  const connectToMainframe = () => {
    if (socket) {
      socket.emit('connect_mainframe', { host, port: parseInt(port) });
    }
  };

  return (
    <main className="flex h-screen bg-black text-white overflow-hidden">
      {/* Sidebar / Config */}
      <div className="w-64 bg-gray-900 border-r border-gray-800 p-4 flex flex-col">
        <h1 className="text-2xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Mainframe<br />Automator
        </h1>

        <div className="space-y-4 mb-8">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Host</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm"
              value={host}
              onChange={(e) => setHost(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Port</label>
            <input
              className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm"
              value={port}
              onChange={(e) => setPort(e.target.value)}
            />
          </div>
          <button
            onClick={connectToMainframe}
            className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded font-bold text-sm transition-colors"
          >
            Connect
          </button>
        </div>

        <div className="mt-auto text-xs text-gray-600">
          v1.0.0 Alpha
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Terminal Area */}
        <div className="flex-1 p-4">
          <TerminalViewer socket={socket} />
        </div>

        {/* Script Editor Area */}
        <div className="w-96 border-l border-gray-800">
          <ScriptEditor socket={socket} />
        </div>
      </div>
    </main>
  );
}
