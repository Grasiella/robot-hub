export default function CameraFeed({ robot }) {
    if (!robot) return null;
    const localNetwork = false;
    const robotIP = localNetwork ? "10.0.0.1" : robot.ip;

    const src = `http://${robotIP}:8080/stream?topic=/camera/image_color&type=ros_compressed`;

    return (
        <section className="mt-6 bg-slate-800/60 rounded-2xl border border-slate-700/50 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
                <h2 className="text-sm font-semibold text-slate-300">
                    Camera -{' '}
                    <span style={{ color: robot.color }}>{robot.name}</span>
                </h2>
            </div>
            <div className="relative bg-black aspect-video flex items-center justify-center">
                <img
                    src={src}
                    alt="camera feed"
                    className="w-full h-full object-contain"
                />
            </div>
        </section>
    );
}
