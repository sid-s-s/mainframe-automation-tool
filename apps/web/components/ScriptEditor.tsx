"use client";

import { useState } from 'react';
import { Socket } from 'socket.io-client';

interface Step {
    id: string;
    type: 'type' | 'press' | 'wait';
    value: string;
}

interface ScriptEditorProps {
    socket: Socket | null;
}

export default function ScriptEditor({ socket }: ScriptEditorProps) {
    const [steps, setSteps] = useState<Step[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [variables, setVariables] = useState<string>('{"custID": "1001"}');

    const addStep = (type: Step['type']) => {
        const newStep: Step = {
            id: Math.random().toString(36).substr(2, 9),
            type,
            value: ''
        };
        setSteps([...steps, newStep]);
    };

    const updateStep = (id: string, value: string) => {
        setSteps(steps.map(s => s.id === id ? { ...s, value } : s));
    };

    const removeStep = (id: string) => {
        setSteps(steps.filter(s => s.id !== id));
    };

    const runScript = async () => {
        if (!socket) return;
        setIsRunning(true);

        let vars = {};
        try {
            vars = JSON.parse(variables);
        } catch (e) {
            alert("Invalid JSON Variables");
            setIsRunning(false);
            return;
        }

        for (const step of steps) {
            // Process variables
            let val = step.value;
            for (const [key, v] of Object.entries(vars)) {
                val = val.replace(new RegExp(`{{${key}}}`, 'g'), v as string);
            }

            if (step.type === 'type') {
                socket.emit('term_write', val);
            } else if (step.type === 'press') {
                if (val === 'Enter') socket.emit('term_write', '\r\n');
                // Add other keys mapping here
            } else if (step.type === 'wait') {
                await new Promise(r => setTimeout(r, parseInt(val) || 1000));
            }

            // Small delay between steps
            await new Promise(r => setTimeout(r, 500));
        }

        setIsRunning(false);
    };

    return (
        <div className="flex flex-col h-full bg-gray-900 text-white p-4 border-l border-gray-700">
            <h2 className="text-xl font-bold mb-4">Script Builder</h2>

            <div className="mb-4">
                <h3 className="text-sm font-semibold mb-2">Variables (JSON)</h3>
                <textarea
                    className="w-full bg-gray-800 border border-gray-600 rounded p-2 text-sm font-mono"
                    rows={3}
                    value={variables}
                    onChange={(e) => setVariables(e.target.value)}
                />
            </div>

            <div className="flex-1 overflow-auto space-y-2 mb-4">
                {steps.map((step, index) => (
                    <div key={step.id} className="bg-gray-800 p-2 rounded flex items-center gap-2">
                        <span className="text-gray-400 text-xs w-6">{index + 1}.</span>
                        <span className="text-blue-400 text-xs font-bold uppercase w-12">{step.type}</span>
                        <input
                            className="flex-1 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                            value={step.value}
                            onChange={(e) => updateStep(step.id, e.target.value)}
                            placeholder={step.type === 'wait' ? 'ms' : 'Value'}
                        />
                        <button onClick={() => removeStep(step.id)} className="text-red-500 hover:text-red-400">×</button>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
                <button onClick={() => addStep('type')} className="bg-blue-600 hover:bg-blue-500 py-1 rounded text-sm">Type</button>
                <button onClick={() => addStep('press')} className="bg-blue-600 hover:bg-blue-500 py-1 rounded text-sm">Key</button>
                <button onClick={() => addStep('wait')} className="bg-blue-600 hover:bg-blue-500 py-1 rounded text-sm">Wait</button>
            </div>

            <button
                onClick={runScript}
                disabled={isRunning}
                className={`w-full py-2 rounded font-bold ${isRunning ? 'bg-gray-600' : 'bg-green-600 hover:bg-green-500'}`}
            >
                {isRunning ? 'Running...' : 'Run Script'}
            </button>
        </div>
    );
}
