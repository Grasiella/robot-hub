import { useRef, useState, useCallback, useEffect } from 'react';


const DPAD = [
    { symbol: '↖', cmd: 'fwd_left' },
    { symbol: '▲', cmd: 'forward' },
    { symbol: '↗', cmd: 'fwd_right' },
    { symbol: '◀', cmd: 'left' },
    { symbol: '■', cmd: 'stop' },
    { symbol: '▶', cmd: 'right' },
    { symbol: '↙', cmd: 'bwd_left' },
    { symbol: '▼', cmd: 'backward' },
    { symbol: '↘', cmd: 'bwd_right' },
];

const VELOCITIES = {
    forward: { linear: 0.5, angular: 0.0 },
    backward: { linear: -0.5, angular: 0.0 },
    left: { linear: 0.0, angular: 0.5 },
    right: { linear: 0.0, angular: -0.5 },
    fwd_left: { linear: 0.3, angular: 0.5 },
    fwd_right: { linear: 0.3, angular: -0.5 },
    bwd_left: { linear: -0.3, angular: -0.5 },
    bwd_right: { linear: -0.3, angular: 0.5 },
    stop: { linear: 0.0, angular: 0.0 },
};

async function apiPost(url, body, sessionId = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (sessionId) headers['X-Leo-Session'] = sessionId;

    const res = await fetch(url, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(body),
    });

    const text = await res.text();
    let data = {};
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { error: text };
        }
    }

    if (!res.ok) {
        throw { status: res.status, body: data };
    }

    return data;
}

export default function DPad({ selectedRobots }) {
    const timerRef = useRef(null);
    const sessionsRef = useRef({});
    const activeCmdRef = useRef(null);
    const pressTokenRef = useRef(0);
    const [activeCmd, setActiveCmd] = useState(null);

    const hasRobots = selectedRobots.length > 0;

    async function sendVel(cmd) {
        if (!hasRobots) return;
        const vel = VELOCITIES[cmd];
        await Promise.all(
            selectedRobots.map((robot) =>
                apiPost(
                    '/api/control/cmd_vel',
                    {
                        robot_id: robot.id,
                        linear: vel.linear,
                        angular: vel.angular,
                    },
                    sessionsRef.current[robot.id],
                ),
            ),
        );
    }

    const onRelease = useCallback(async () => {
        const hasSessions = Object.keys(sessionsRef.current).length > 0;
        if (!activeCmdRef.current && !timerRef.current && !hasSessions) {
            console.log('[DPad] onRelease early return - no active cmd, timer, or sessions');
            return;
        }

        pressTokenRef.current += 1;
        console.log('[DPad] onRelease start, activeCmd:', activeCmdRef.current, 'token:', pressTokenRef.current);

        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
            console.log('[DPad] Timer cleared');
        }

        if (hasRobots && activeCmdRef.current) {
            console.log('[DPad] Sending stop velocity');
            try {
                await sendVel('stop');
            } catch (err) {
                console.error('[DPad] stop velocity failed', err);
            }
        }

        if (hasRobots && hasSessions) {
            console.log('[DPad] Releasing robots:', selectedRobots.map((r) => r.id));
            await Promise.all(
                selectedRobots.map((robot) =>
                    apiPost(
                        '/api/control/release',
                        { robot_ids: [String(robot.id)] },
                        sessionsRef.current[robot.id],
                    ).catch((err) => {
                        console.warn('[DPad] release failed for', robot.id, err);
                    }),
                ),
            );
            console.log('[DPad] All robots released');
        }

        activeCmdRef.current = null;
        setActiveCmd(null);
        sessionsRef.current = {};
        console.log('[DPad] onRelease complete - state cleared');
    }, [hasRobots, selectedRobots]);

    async function onPress(cmd) {
        console.log('[DPad] onPress start:', cmd);
        if (!cmd || !hasRobots) {
            console.log('[DPad] onPress early return - cmd:', cmd, 'hasRobots:', hasRobots);
            return;
        }
        if (cmd === 'stop') {
            await onRelease();
            return;
        }

        const token = ++pressTokenRef.current;
        console.log('[DPad] press token assigned:', token);

        console.log('[DPad] Claiming leases for robots:', selectedRobots.map((r) => r.id));
        try {
            await Promise.all(
                selectedRobots.map(async (robot) => {
                    console.log(`[DPad] Claiming for robot ${robot.id}...`);
                    const result = await apiPost('/api/control/claim', {
                        robot_id: String(robot.id),
                    });
                    console.log(`[DPad] Claim result for ${robot.id}:`, result);
                    if (result.session_id) {
                        sessionsRef.current[robot.id] = result.session_id;
                        console.log(`[DPad] Session stored for ${robot.id}: ${result.session_id}`);
                    } else {
                        console.warn(`[DPad] No session_id received for ${robot.id}!`);
                    }
                }),
            );
        } catch (err) {
            console.error('[DPad] claim failed', err);
            await onRelease();
            return;
        }

        console.log('[DPad] All leases claimed. sessionsRef:', sessionsRef.current);

        activeCmdRef.current = cmd;
        setActiveCmd(cmd);
        console.log('[DPad] Command set:', cmd);

        try {
            await sendVel(cmd);
        } catch (err) {
            console.error('[DPad] initial command failed', err);
            await onRelease();
            return;
        }

        if (pressTokenRef.current !== token || activeCmdRef.current !== cmd) {
            console.log('[DPad] command aborted before timer start', token, pressTokenRef.current);
            return;
        }

        timerRef.current = setInterval(() => {
            if (pressTokenRef.current !== token || activeCmdRef.current !== cmd) {
                if (timerRef.current) {
                    clearInterval(timerRef.current);
                    timerRef.current = null;
                }
                return;
            }

            sendVel(cmd).catch((err) => {
                console.error('[DPad] repeated command failed', err);
                void onRelease();
            });
        }, 100);
        console.log('[DPad] Timer started');
    }

    useEffect(() => {
        console.log('[DPad] useEffect - activeCmd changed to:', activeCmd);
        function handleMouseUp() {
            console.log('[DPad] handleMouseUp fired - activeCmdRef.current:', activeCmdRef.current);
            if (activeCmdRef.current) {
                console.log('[DPad] Calling onRelease from handleMouseUp');
                onRelease();
            }
        }

        function handleTouchEnd() {
            console.log('[DPad] handleTouchEnd fired - activeCmdRef.current:', activeCmdRef.current);
            if (activeCmdRef.current) {
                console.log('[DPad] Calling onRelease from handleTouchEnd');
                onRelease();
            }
        }

        if (activeCmd) {
            console.log('[DPad] Adding event listeners for activeCmd:', activeCmd);
            document.addEventListener('mouseup', handleMouseUp);
            document.addEventListener('touchend', handleTouchEnd);

            return () => {
                console.log('[DPad] Removing event listeners');
                document.removeEventListener('mouseup', handleMouseUp);
                document.removeEventListener('touchend', handleTouchEnd);
            };
        }
    }, [activeCmd, onRelease]);

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    return (
        <div className="flex flex-col items-center gap-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                Front
            </div>

            <div className="grid grid-cols-3 gap-3 w-48">
                {DPAD.map(({ symbol, cmd }, i) => (
                    <button
                        key={i}
                        disabled={!cmd || !hasRobots}
                        onMouseDown={() => onPress(cmd)}
                        onTouchStart={() => onPress(cmd)}
                        className={`h-12 w-12 flex items-center justify-center rounded-xl
                            backdrop-blur-md border transition-all duration-200 text-lg
                            ${
                            !cmd || !hasRobots
                                ? 'opacity-30 cursor-default border-slate-700 bg-slate-700/30'
                                : cmd === 'stop'
                                    ? 'bg-red-500/70 hover:bg-red-500 border-red-500'
                                    : activeCmd === cmd
                                        ? 'bg-purple-500 border-purple-400'
                                        : 'bg-slate-700/50 border-slate-600 hover:bg-purple-500/20 hover:border-purple-400'
                            }`}
                    >
                        {symbol}
                    </button>
                ))}
            </div>

            <div className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                Rear
            </div>
        </div>
    );
}
