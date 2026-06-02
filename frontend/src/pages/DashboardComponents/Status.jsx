export default function StatusPanel({ selectedRobots }) {
    return (
        <section className="mt-8 bg-slate-800 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-3">Status</h2>

            {selectedRobots.length === 0 ? (
                <p className="text-slate-500 text-sm">No robot selected</p>
            ) : (
                <div className="flex flex-wrap gap-3">
                    {selectedRobots.map((robot) => (
                        <div
                            key={robot.id}
                            className="flex items-center gap-2 bg-slate-700/50 border border-slate-600 px-3 py-1.5 rounded-lg"
                        >
                            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                                <div
                                    className="w-2.5 h-2.5 rounded-full"
                                    style={{ backgroundColor: robot.color }}
                                />
                            <span className="font-medium text-sm">{robot.name}</span>
                            <span className="text-slate-400 font-mono text-xs">
                                {robot.ip}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
