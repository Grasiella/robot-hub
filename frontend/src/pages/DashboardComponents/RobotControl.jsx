import { ALGORITHMS } from '../../features/algorithms';
import AlgorithmPanel from './Algorithm';
import ManualControl from './ManualControl';


export default function RobotControl({ selectedRobots }) {
    return (
        <section className="grid md:grid-cols-2 gap-6">
            <ManualControl selectedRobots={selectedRobots} />
            <AlgorithmPanel algorithms={ALGORITHMS} selectedRobots={selectedRobots} />
        </section>
    );
}
