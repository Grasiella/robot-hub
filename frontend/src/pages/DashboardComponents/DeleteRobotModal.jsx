export default function DeleteRobotModal({ robot, onConfirm, onClose }) {
    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                <h2 className="text-lg font-bold mb-2">Remove Robot</h2>
                <p className="text-slate-400 text-sm mb-6">
                    Are you sure you want to remove{' '}
                    <span className="text-white font-semibold">{robot.name}</span>?
                    This action cannot be undone.
                </p>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-700 transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={() => onConfirm(robot.id)}
                        className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-700 font-semibold transition"
                    >
                        Remove
                    </button>
                </div>
            </div>
        </div>
    );
}
