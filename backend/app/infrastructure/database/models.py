from sqlalchemy import Column, String

from infrastructure.database.base import Base


class RobotModel(Base):
    __tablename__ = "robot"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    color = Column(String, nullable=False, default="#6b7280")
    ip = Column(String, nullable=False)
    cmd_vel_topic = Column(String, nullable=False, default="/cmd_vel")
    ssh_user = Column(String, nullable=True)
    ssh_service = Column(String, nullable=True)
