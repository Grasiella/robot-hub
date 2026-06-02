import { useState } from 'react';
import DeleteRobotModal from './DeleteRobotModal';

export default function RobotListView({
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
            <div className="flex flex-col gap-2">
            {robots.map((robot) => {
                const selected = isSelected(robot);

                return (
                <div
                    key={robot.id}
                    onClick={() => onToggle(robot)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                    selected
                        ? 'border-purple-400 bg-purple-500/10'
                        : 'border-slate-700 hover:bg-slate-800/60'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div
                            className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${
                            selected
                                ? 'bg-purple-500 border-purple-400 text-white'
                                : 'border-slate-500'
                            }`}
                        >
                            {selected && '✓'}
                        </div>

                        <div
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: robot.color }}
                        />

                        <span className="font-medium">{robot.name}</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-xs text-slate-400 font-mono">
                            {robot.ip}
                        </span>

                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                setPendingDelete(robot);
                            }}
                            className="text-slate-500 hover:text-red-400 text-xs"
                        >
                            ✕
                        </button>
                    </div>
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
