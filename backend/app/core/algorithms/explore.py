import random
import threading
import time

from core.algorithms.base import Algorithm

_TWIST_TYPE = "geometry_msgs/msg/Twist"
_LINEAR_SPEED = 0.4
_ANGULAR_SPEED = 0.8
_MIN_FORWARD = 2.0
_MAX_FORWARD = 5.0
_MIN_TURN = 1.0
_MAX_TURN = 2.5


class ExploreAlgorithm(Algorithm):
    name = "explore"

    def __init__(self):
        self._stop_events: dict[str, threading.Event] = {}

    def start(self, robot, ros_client, config: dict):
        ev = threading.Event()
        self._stop_events[robot.id] = ev
        threading.Thread(
            target=self._run,
            args=(robot, ros_client, ev),
            daemon=True,
        ).start()

    def stop(self, robot, ros_client):
        ev = self._stop_events.pop(robot.id, None)
        if ev:
            ev.set()
        self._publish(ros_client, robot, 0.0, 0.0)

    def _run(self, robot, ros_client, stop_event: threading.Event):
        while not stop_event.is_set():
            self._drive(
                ros_client, robot, stop_event,
                _LINEAR_SPEED, 0.0,
                random.uniform(_MIN_FORWARD, _MAX_FORWARD),
            )
            if stop_event.is_set():
                break
            direction = random.choice([-1, 1])
            self._drive(
                ros_client, robot, stop_event,
                0.0, direction * _ANGULAR_SPEED,
                random.uniform(_MIN_TURN, _MAX_TURN),
            )

        self._publish(ros_client, robot, 0.0, 0.0)
        self._stop_events.pop(robot.id, None)

    def _drive(self, ros_client, robot, stop_event, linear, angular, duration):
        deadline = time.monotonic() + duration
        while time.monotonic() < deadline and not stop_event.is_set():
            self._publish(ros_client, robot, linear, angular)
            time.sleep(0.1)

    def _publish(self, ros_client, robot, linear, angular):
        ros_client.publish(
            robot_id=robot.id,
            topic=robot.cmd_vel_topic,
            msg={
                "linear": {"x": linear, "y": 0.0, "z": 0.0},
                "angular": {"x": 0.0, "y": 0.0, "z": angular},
            },
            msg_type=_TWIST_TYPE,
        )
