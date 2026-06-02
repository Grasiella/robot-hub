import { useState } from 'react';
import RobotControl from './DashboardComponents/RobotControl';
import StatusPanel from './DashboardComponents/Status';
import RobotSelector from './DashboardComponents/RobotSelector';
import DashboardHeader from './DashboardComponents/DashboardHeader';
import AddRobotModal from './DashboardComponents/AddRobotModal';
import CameraFeed from './DashboardComponents/CameraFeed';


export default function Dashboard({
    robots,
    selectedRobots,
    onToggleRobot,
    onAddRobot,
    onDeleteRobot,
}) {
    const [showAddModal, setShowAddModal] = useState(false);

    function handleAdd(robot) {
        onAddRobot(robot);
        setShowAddModal(false);
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-800 via-slate-900 to-slate-700 text-white p-6">
            <DashboardHeader onAddRobot={() => setShowAddModal(true)} />

            <RobotSelector
                robots={robots}
                selectedRobots={selectedRobots}
                onToggle={onToggleRobot}
                onDelete={onDeleteRobot}
            />

            <RobotControl selectedRobots={selectedRobots} />

            <CameraFeed robot={selectedRobots[0] ?? null} />

            <StatusPanel selectedRobots={selectedRobots} />

            {showAddModal && (
                <AddRobotModal
                    onAdd={handleAdd}
                    onClose={() => setShowAddModal(false)}
                />
            )}
        </div>
    );
}
