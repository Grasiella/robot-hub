import { useState, useMemo } from 'react';
import RobotGridView from './RobotGridView';
import RobotListView from './RobotListView';


const ROSBRIDGE_STATUS = { idle: 'idle', loading: 'loading', ok: 'ok', error: 'error' };

export default function RobotSelector({
    robots,
    selectedRobots,
    onToggle,
    onDelete,
}) {
    const [search, setSearch] = useState('');
    const [view, setView] = useState('grid');
    const [rosbridgeStatus, setRosbridgeStatus] = useState(ROSBRIDGE_STATUS.idle);
    const [rosbridgeErrors, setRosbridgeErrors] = useState([]);

    const filteredRobots = useMemo(() => {
        return robots.filter(
        (r) =>
            r.name.toLowerCase().includes(search.toLowerCase()) ||
            r.ip.includes(search),
        );
    }, [robots, search]);

    const isSelected = (robot) => selectedRobots.some((r) => r.id === robot.id);

    async function handleStartRosbridge() {
        setRosbridgeStatus(ROSBRIDGE_STATUS.loading);
        setRosbridgeErrors([]);
        try {
            const res = await fetch('/api/control/start_rosbridge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ robot_ids: selectedRobots.map((r) => r.id) }),
            });
            const data = await res.json();
            const errors = Object.entries(data.results ?? {})
                .filter(([, v]) => !v.ok)
                .map(([id, v]) => `${id}: ${v.error}`);
            setRosbridgeErrors(errors);
            setRosbridgeStatus(errors.length === 0 ? ROSBRIDGE_STATUS.ok : ROSBRIDGE_STATUS.error);
        } catch (e) {
            setRosbridgeErrors([e.message]);
            setRosbridgeStatus(ROSBRIDGE_STATUS.error);
        } finally {
            setTimeout(() => setRosbridgeStatus(ROSBRIDGE_STATUS.idle), 4000);
        }
    }

    const rosbridgeBtnClass = {
        [ROSBRIDGE_STATUS.idle]:    'border-slate-600 text-slate-300 hover:bg-slate-700',
        [ROSBRIDGE_STATUS.loading]: 'border-slate-600 text-slate-400 cursor-wait opacity-70',
        [ROSBRIDGE_STATUS.ok]:      'border-green-600 text-green-400 bg-green-500/10',
        [ROSBRIDGE_STATUS.error]:   'border-red-600 text-red-400 bg-red-500/10',
    }[rosbridgeStatus];

    const rosbridgeBtnLabel = {
        [ROSBRIDGE_STATUS.idle]:    'Start Rosbridge',
        [ROSBRIDGE_STATUS.loading]: 'Starting…',
        [ROSBRIDGE_STATUS.ok]:      'Rosbridge started',
        [ROSBRIDGE_STATUS.error]:   'Start failed',
    }[rosbridgeStatus];

    return (
        <section className="mb-8">
            <div className="flex items-center justify-between mb-4 gap-3">
                <div className="flex items-center gap-3 flex-wrap">
                    <h2 className="text-xl font-semibold">Fleet</h2>
                    {selectedRobots.length > 0 && (
                        <span className="text-xs text-purple-400 bg-purple-500/10 border border-purple-500/30 px-2 py-0.5 rounded-full">
                            {selectedRobots.length} selected
                        </span>
                    )}
                    {selectedRobots.length > 0 && (
                        <button
                            onClick={handleStartRosbridge}
                            disabled={rosbridgeStatus === ROSBRIDGE_STATUS.loading}
                            className={`text-xs px-3 py-1 rounded-lg border transition ${rosbridgeBtnClass}`}
                        >
                            {rosbridgeBtnLabel} (building)
                        </button>
                    )}
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setView('grid')}
                        className={`px-2 py-1 text-xs rounded ${
                        view === 'grid'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'text-slate-400'
                        }`}
                    >
                        Grid
                    </button>
                    <button
                        onClick={() => setView('list')}
                        className={`px-2 py-1 text-xs rounded ${
                        view === 'list'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'text-slate-400'
                        }`}
                    >
                        List
                    </button>
                </div>
            </div>

            {rosbridgeErrors.length > 0 && (
                <div className="mb-3 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs space-y-0.5">
                    {rosbridgeErrors.map((e, i) => <p key={i}>{e}</p>)}
                </div>
            )}

            <input
                type="text"
                placeholder="Search robot..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mb-4 w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
            />

            {robots.length === 0 ? (
                <p className="text-slate-500 text-sm">
                    No robots registered. Add one to get started.
                </p>
            ) : (
                <div className="max-h-105 overflow-y-auto pr-2">
                    {view === 'grid' ? (
                        <RobotGridView
                            robots={filteredRobots}
                            isSelected={isSelected}
                            onToggle={onToggle}
                            onDelete={onDelete}
                        />
                    ) : (
                        <RobotListView
                            robots={filteredRobots}
                            isSelected={isSelected}
                            onToggle={onToggle}
                            onDelete={onDelete}
                        />
                    )}
                </div>
            )}
        </section>
    );
}
