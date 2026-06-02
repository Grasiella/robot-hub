export default function DashboardHeader({ onAddRobot }) {
    return (
        <header className="mb-10 flex items-start justify-between">
            <div>
                <h1 className="text-4xl font-bold bg-linear-to-r from-pink-400 to-blue-500 bg-clip-text text-transparent">
                    RobotHub - Leo Rover Control Hub
                </h1>
                <p className="text-slate-400 mt-2">
                    Control, monitor and run algorithms on your robots
                </p>
            </div>
            <button
                onClick={onAddRobot}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-xl font-semibold transition-all duration-200 hover:scale-105 shadow-lg shadow-purple-500/20"
            >
                <span className="text-lg leading-none">+</span>
                New Robot
            </button>
        </header>
    );
}
