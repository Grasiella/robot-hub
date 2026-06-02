import { useState } from 'react';
import DeleteRobotModal from './DeleteRobotModal';

export default function RobotGridView({
    robots,
    isSelected,
    onToggle,
    onDelete,
}) {
    const [pendingDelete, setPendingDelete] = useState(null);

    function handleConfirmDelete(id) {
        onDelete(id);
        setPendingDelete(null);
    }

    return (
        <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {robots.map((robot) => {
                    const selected = isSelected(robot);

                    return (
                        <div
                            key={robot.id}
                            onClick={() => onToggle(robot)}
                            className={`relative p-4 rounded-2xl m-1 border backdrop-blur-md transition-all duration-300 cursor-pointer select-none ${
                            selected
                                ? 'border-purple-400 bg-purple-500/10 shadow-lg shadow-purple-500/20 ring-2 ring-purple-400'
                                : 'border-slate-700 hover:bg-slate-800/60'
                            }`}
                        >
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setPendingDelete(robot);
                                }}
                                className="absolute top-2 right-2 w-5 h-5 flex items-center justify-center text-slate-500 hover:text-red-400 text-xs"
                            >
                                ✕
                            </button>

                            <div className="flex items-center gap-2 mb-2">
                                <div
                                    className="w-3 h-3 rounded-full"
                                    style={{ backgroundColor: robot.color }}
                                />
                                <span className="font-medium truncate pr-4">{robot.name}</span>
                            </div>

                            <p className="text-slate-400 text-xs font-mono">{robot.ip}</p>

                            {selected && (
                                <div className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                            )}
                        </div>
                    );
                })}
            </div>

            {pendingDelete && (
                <DeleteRobotModal
                    robot={pendingDelete}
                    onConfirm={handleConfirmDelete}
                    onClose={() => setPendingDelete(null)}
                />
            )}
        </>
    );
}
