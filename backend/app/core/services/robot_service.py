from core.algorithms import (
    AlgorithmRegistry,
    ExploreAlgorithm,
    SquareAlgorithm,
)
from core.entities.robot import Robot
from infrastructure.database.models import RobotModel
from infrastructure.ros.rosbridge_client import RosbridgeClient

from sqlalchemy.orm import Session


def _get_robot(db: Session, robot_id: str) -> Robot:
    model = db.query(RobotModel).filter(RobotModel.id == robot_id).first()
    if model is None:
        raise ValueError(f"Unknown robot: {robot_id}")
    return Robot(
        id=model.id,
        name=model.name,
        color=model.color,
        ip=model.ip,
        cmd_vel_topic=model.cmd_vel_topic,
        ssh_user=model.ssh_user,
        ssh_service=model.ssh_service,
    )


class RobotService:

    def __init__(self):
        self.registry = AlgorithmRegistry()
        self.registry.register(ExploreAlgorithm())
        self.registry.register(SquareAlgorithm())
        self.ros = RosbridgeClient()

    def send_cmd_vel(self, db: Session, robot_id: str, linear: float, angular: float):
        robot = _get_robot(db, robot_id)
        self.ros.publish(
            robot_id=robot_id,
            ws_url=robot.ws_url,
            topic=robot.cmd_vel_topic,
            msg={
                "linear": {"x": linear, "y": 0.0, "z": 0.0},
                "angular": {"x": 0.0, "y": 0.0, "z": angular},
            },
            msg_type="geometry_msgs/msg/Twist",
        )

    def start_algorithm(self, db: Session, robot_id: str, algorithm: str, config=None):
        robot = _get_robot(db, robot_id)
        algo = self.registry.get(algorithm)
        algo.start(robot, self.ros, config or {})

    def stop_algorithm(self, db: Session, robot_id: str, algorithm: str):
        robot = _get_robot(db, robot_id)
        algo = self.registry.get(algorithm)
        algo.stop(robot, self.ros)

    def emergency_stop(self, db: Session, robot_id: str):
        robot = _get_robot(db, robot_id)
        self.registry.stop_all(robot, self.ros)
        self.ros.publish(
            robot_id=robot_id,
            ws_url=robot.ws_url,
            topic=robot.cmd_vel_topic,
            msg={
                "linear": {"x": 0.0, "y": 0.0, "z": 0.0},
                "angular": {"x": 0.0, "y": 0.0, "z": 0.0},
            },
            msg_type="geometry_msgs/msg/Twist",
        )
