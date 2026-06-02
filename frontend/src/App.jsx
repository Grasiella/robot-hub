import { useState, useEffect } from "react";
import Dashboard from "./pages/Dashboard";

const COLOR_PALETTE = [
    "#a855f7", "#2563eb", "#16a34a", "#dc2626",
    "#f59e0b", "#ec4899", "#06b6d4", "#84cc16",
];

function pickColor(robots) {
    const used = new Set(robots.map((r) => r.color));
    return COLOR_PALETTE.find((c) => !used.has(c)) ?? COLOR_PALETTE[robots.length % COLOR_PALETTE.length];
}

function App() {
    const [robots, setRobots] = useState([]);
    const [selectedRobots, setSelectedRobots] = useState([]);

    useEffect(() => {
        fetch("/api/robots")
            .then((r) => r.json())
            .then(setRobots)
            .catch(console.error);
    }, []);

    async function addRobot({ name, ip, cmd_vel_topic }) {
        const color = pickColor(robots);
        const res = await fetch("/api/robots", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, ip, cmd_vel_topic: cmd_vel_topic || "/cmd_vel", color }),
        });
        if (res.ok) {
            const robot = await res.json();
            setRobots((prev) => [...prev, robot]);
        }
    }

    async function deleteRobot(id) {
        const res = await fetch(`/api/robots/${id}`, { method: "DELETE" });
        if (res.ok) {
            setRobots((prev) => prev.filter((r) => r.id !== id));
            setSelectedRobots((prev) => prev.filter((r) => r.id !== id));
        }
    }

    function toggleRobot(robot) {
        setSelectedRobots((prev) =>
            prev.some((r) => r.id === robot.id)
                ? prev.filter((r) => r.id !== robot.id)
                : [...prev, robot]
        );
    }

    return (
        <Dashboard
            robots={robots}
            selectedRobots={selectedRobots}
            onToggleRobot={toggleRobot}
            onAddRobot={addRobot}
            onDeleteRobot={deleteRobot}
        />
    );
}

export default App;
