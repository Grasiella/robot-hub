import { useRef, useState, useCallback, useEffect } from 'react';

export default function Joystick({ selectedRobots }) {
    const containerRef = useRef(null);
    const sessionsRef = useRef({});
    const isActiveRef = useRef(false);

    const posRef = useRef({ x: 0, y: 0 });
    const frameRef = useRef(null);

    const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
    const [isActive, setIsActive] = useState(false);

    const hasRobots = selectedRobots.length > 0;

    const SIZE = 140;
    const RADIUS = SIZE / 2;
    const DEAD_ZONE = 0.08;

    function calculateVelocities(x, y) {
        const nx = x / RADIUS;
        const ny = y / RADIUS;

        const dist = Math.sqrt(nx * nx + ny * ny);

        if (dist < DEAD_ZONE) return { linear: 0, angular: 0 };

        const strength = Math.pow(dist, 1.5);

        const linear = -ny * strength * 0.6;
        const angular = nx * strength * 0.6;

        return { linear, angular };
    }

    const updatePosition = () => {
        setJoystickPos({ ...posRef.current });
        frameRef.current = null;
    };

    function scheduleUpdate(x, y) {
        posRef.current = { x, y };

        if (!frameRef.current) {
            frameRef.current = requestAnimationFrame(updatePosition);
        }
    }

    const handleMove = useCallback((e) => {
        if (!isActiveRef.current || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const centerX = rect.left + RADIUS;
        const centerY = rect.top + RADIUS;

        let clientX, clientY;
        if (e.touches) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        let x = clientX - centerX;
        let y = clientY - centerY;

        const dist = Math.sqrt(x * x + y * y);

        const MAX = RADIUS * 0.85;

        if (dist > MAX) {
            x = (x / dist) * MAX;
            y = (y / dist) * MAX;
        }

        scheduleUpdate(x, y);

        const { linear, angular } = calculateVelocities(x, y);
        void sendVelocities(linear, angular).catch((err) => console.error('[Joystick] sendVelocities failed', err));

    }, [selectedRobots]);

    function animateBack() {
        let { x, y } = posRef.current;

        const friction = 0.85;

        function step() {
            x *= friction;
            y *= friction;

            if (Math.abs(x) < 0.5 && Math.abs(y) < 0.5) {
                posRef.current = { x: 0, y: 0 };
                setJoystickPos({ x: 0, y: 0 });
                return;
            }

            posRef.current = { x, y };
            setJoystickPos({ x, y });

            requestAnimationFrame(step);
        }

        step();
    }

    const handleEnd = useCallback(async () => {
        if (!isActiveRef.current) return;

        isActiveRef.current = false;
        setIsActive(false);

        await sendVelocities(0, 0);
        await releaseLeases();

        animateBack();

    }, []);

    async function handleStart(e) {
        if (!hasRobots) return;

        isActiveRef.current = true;
        setIsActive(true);

        await claimLeases();
        handleMove(e);
    }

    useEffect(() => {
        if (isActive) {
            document.addEventListener('mousemove', handleMove);
            document.addEventListener('mouseup', handleEnd);
            document.addEventListener('touchmove', handleMove);
            document.addEventListener('touchend', handleEnd);
        }

        return () => {
            document.removeEventListener('mousemove', handleMove);
            document.removeEventListener('mouseup', handleEnd);
            document.removeEventListener('touchmove', handleMove);
            document.removeEventListener('touchend', handleEnd);
        };
    }, [isActive, handleMove, handleEnd]);

    async function apiPost(url, body, sessionId = null) {
        const headers = { 'Content-Type': 'application/json' };
        if (sessionId) headers['X-Leo-Session'] = sessionId;

        const res = await fetch(url, {
            method: 'POST',
            headers,
            credentials: 'include',
            body: JSON.stringify(body),
        });

        return res.json().catch(() => ({}));
    }

    async function claimLeases() {
        await Promise.all(
            selectedRobots.map(async (robot) => {
                const result = await apiPost('/api/control/claim', {
                    robot_id: String(robot.id),
                });
                if (result.session_id)
                    sessionsRef.current[robot.id] = result.session_id;
            }),
        );
    }

    async function sendVelocities(linear, angular) {
        await Promise.all(
            selectedRobots.map((robot) =>
                apiPost(
                    '/api/control/cmd_vel',
                    { robot_id: robot.id, linear, angular },
                    sessionsRef.current[robot.id],
                ),
            ),
        );
    }

    async function releaseLeases() {
        await Promise.all(
            selectedRobots.map((robot) =>
                apiPost(
                    '/api/control/release',
                    { robot_ids: [String(robot.id)] },
                    sessionsRef.current[robot.id],
                ),
            ),
        );
        sessionsRef.current = {};
    }

    const intensity =
        Math.sqrt(joystickPos.x ** 2 + joystickPos.y ** 2) / RADIUS;

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                Analog Stick
            </div>

            <div
                ref={containerRef}
                onMouseDown={handleStart}
                onTouchStart={handleStart}
                className={`relative rounded-full border-2 select-none
                ${isActive ? 'border-purple-500 bg-purple-500/10' : 'border-slate-600 bg-slate-900/50'}
                ${!hasRobots ? 'opacity-30' : 'cursor-grab active:cursor-grabbing'}
            `}
                style={{ width: SIZE, height: SIZE }}
            >
                <div className="absolute inset-2 rounded-full border border-slate-700 opacity-40" />

                <div className="absolute top-1/2 left-1/2 w-1 h-1 bg-slate-500 rounded-full -translate-x-1/2 -translate-y-1/2" />

                <div
                    className={`absolute w-7 h-7 rounded-full pointer-events-none
                        ${isActive ? 'bg-purple-500 shadow-lg' : 'bg-slate-400'}
                    `}
                    style={{
                        left: `${RADIUS + joystickPos.x}px`,
                        top: `${RADIUS + joystickPos.y}px`,
                        transform: `translate(-50%, -50%) scale(${1 + intensity * 0.4})`,
                        boxShadow: isActive
                            ? `0 0 ${20 * intensity}px rgba(168,85,247,0.8)`
                            : 'none',
                    }}
                />
            </div>
        </div>
    );
}
