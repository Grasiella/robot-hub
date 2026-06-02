import { useState } from 'react';


export default function AddRobotModal({ onAdd, onClose }) {
    const [name, setName] = useState('');
    const [ip, setIp] = useState('');
    const [cmdVelTopic, setCmdVelTopic] = useState('/cmd_vel');

    function handleSubmit(e) {
        e.preventDefault();
        if (!name.trim() || !ip.trim()) return;
        onAdd({ name: name.trim(), ip: ip.trim(), cmd_vel_topic: cmdVelTopic.trim() || '/cmd_vel' });
    }

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Add New Robot</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm text-slate-400 mb-1">
                        Robot Name
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alpha"
                        required
                        autoFocus
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    />
                </div>

                <div>
                    <label className="block text-sm text-slate-400 mb-1">
                        IP Address
                    </label>
                    <input
                        type="text"
                        value={ip}
                        onChange={(e) => setIp(e.target.value)}
                        placeholder="e.g. 192.168.0.100"
                        required
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    />
                </div>

                <div>
                    <label className="block text-sm text-slate-400 mb-1">
                        cmd_vel Topic
                    </label>
                    <input
                        type="text"
                        value={cmdVelTopic}
                        onChange={(e) => setCmdVelTopic(e.target.value)}
                        placeholder="/cmd_vel"
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
                    />
                </div>

                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex-1 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 font-semibold transition"
                    >
                        Add Robot
                    </button>
                </div>
            </form>
        </div>
        </div>
    );
}
