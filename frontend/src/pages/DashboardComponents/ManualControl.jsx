import Joystick from './Joystick';
import DPad from './DPad';


export default function ManualControl({ selectedRobots }) {
    const hasRobots = selectedRobots.length > 0;

    return (
        <div className="bg-slate-800 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-6">Manual Control</h2>

            {!hasRobots && (
                <p className="text-slate-400 text-sm mb-4">
                    First, select one or more robots from the list to enable manual control
                </p>
            )}

            <div className="flex gap-8 justify-center items-start">
                <DPad selectedRobots={selectedRobots} />

                <Joystick selectedRobots={selectedRobots} />
            </div>
        </div>
    );
}

