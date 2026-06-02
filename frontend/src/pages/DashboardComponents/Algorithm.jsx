import { useState } from 'react';


async function apiPost(url, body) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    return res.json().catch(() => ({}));
}

export default function AlgorithmPanel({ algorithms, selectedRobots }) {
    const [running, setRunning] = useState(null);

    const hasRobots = selectedRobots.length > 0;
    const robotIds = selectedRobots.map((r) => r.id);

    async function handleEmergencyStop() {
        if (!hasRobots) return;
        await apiPost('/api/control/emergency_stop', { robot_ids: robotIds });
        setRunning(null);
    }

    async function handleRun(algorithmId) {
        if (!hasRobots) return;

        if (running === algorithmId) {
            await apiPost('/api/control/stop_algorithm', {
                robot_ids: robotIds,
                algorithm: algorithmId,
            });
            await apiPost('/api/control/release', {
                robot_ids: robotIds.map(String),
            });
            setRunning(null);
        } else {
            if (running) {
                await apiPost('/api/control/stop_algorithm', {
                robot_ids: robotIds,
                algorithm: running,
                });
            }
            await Promise.all(
                robotIds.map((id) =>
                apiPost('/api/control/claim', { robot_id: String(id) }),
                ),
            );
            await apiPost('/api/control/start_algorithm', {
                robot_ids: robotIds,
                algorithm: algorithmId,
            });
            setRunning(algorithmId);
        }
    }

    return (
        <div className="bg-slate-800 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-4">Algorithms</h2>

            {!hasRobots && (
                <p className="text-slate-400 text-sm mb-3">
                    First, select a robot
                </p>
            )}

            <button
                onClick={handleEmergencyStop}
                disabled={!hasRobots}
                className={
                    `w-full p-3 rounded-xl border font-bold tracking-wide mb-4 transition-all duration-200
                    ${
                    !hasRobots
                        ? 'opacity-30 cursor-default border-red-900 bg-red-900/20 text-red-400'
                        : 'border-red-500 bg-red-500/20 hover:bg-red-500 text-red-400 hover:text-white'
                    }`}
            >
                STOP
            </button>

            <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-2">
                {algorithms.map((algorithm) => (
                    <button
                        key={algorithm.id}
                        onClick={() => handleRun(algorithm.id)}
                        disabled={!hasRobots}
                        className={
                            `p-3 rounded-xl border transition-all duration-200 text-left
                            ${
                            running === algorithm.id
                                ? 'border-green-400 bg-green-500/20'
                                : !hasRobots
                                ? 'border-slate-700 bg-slate-700/20 opacity-50 cursor-default'
                                : 'bg-slate-700/40 border-slate-600 hover:border-blue-400 hover:bg-blue-500/10'
                            }`}
                    >
                        {algorithm.name}
                        {running === algorithm.id && (
                            <span className="ml-2 text-green-400 text-sm">(rodando)</span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
