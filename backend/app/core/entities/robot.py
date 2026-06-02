from dataclasses import dataclass, field


@dataclass
class Robot:
    id: str
    name: str
    color: str
    ip: str
    cmd_vel_topic: str = "/cmd_vel"
    ssh_user: str | None = None
    ssh_service: str | None = None

    @property
    def ws_url(self) -> str:
        return f"ws://{self.ip}:9090"
