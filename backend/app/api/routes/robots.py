import re

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from infrastructure.database.models import RobotModel
from infrastructure.database.session import get_db

router = APIRouter()

COLOR_PALETTE = [
    "#a855f7", "#2563eb", "#16a34a", "#dc2626",
    "#f59e0b", "#ec4899", "#06b6d4", "#84cc16",
]


def _slug(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def _pick_color(db: Session) -> str:
    used = {r.color for r in db.query(RobotModel.color).all()}
    for c in COLOR_PALETTE:
        if c not in used:
            return c
    robots = db.query(RobotModel).all()
    return COLOR_PALETTE[len(robots) % len(COLOR_PALETTE)]


class RobotCreate(BaseModel):
    name: str
    ip: str
    cmd_vel_topic: str = "/cmd_vel"
    color: str | None = None
    ssh_user: str | None = None
    ssh_service: str | None = None


class RobotUpdate(BaseModel):
    name: str | None = None
    ip: str | None = None
    cmd_vel_topic: str | None = None
    color: str | None = None
    ssh_user: str | None = None
    ssh_service: str | None = None


def _to_dict(r: RobotModel) -> dict:
    return {
        "id": r.id,
        "name": r.name,
        "color": r.color,
        "ip": r.ip,
        "cmd_vel_topic": r.cmd_vel_topic,
        "ssh_user": r.ssh_user,
        "ssh_service": r.ssh_service,
    }


@router.get("/robots", tags=["Robots"])
def list_robots(db: Session = Depends(get_db)):
    return [_to_dict(r) for r in db.query(RobotModel).all()]


@router.post("/robots", tags=["Robots"], status_code=201)
def create_robot(body: RobotCreate, db: Session = Depends(get_db)):
    base_id = _slug(body.name)
    robot_id = base_id
    suffix = 2
    while db.query(RobotModel).filter(RobotModel.id == robot_id).first():
        robot_id = f"{base_id}-{suffix}"
        suffix += 1

    robot = RobotModel(
        id=robot_id,
        name=body.name,
        color=body.color or _pick_color(db),
        ip=body.ip,
        cmd_vel_topic=body.cmd_vel_topic,
        ssh_user=body.ssh_user,
        ssh_service=body.ssh_service,
    )
    db.add(robot)
    db.commit()
    db.refresh(robot)
    return _to_dict(robot)


@router.put("/robots/{robot_id}", tags=["Robots"])
def update_robot(robot_id: str, body: RobotUpdate, db: Session = Depends(get_db)):
    robot = db.query(RobotModel).filter(RobotModel.id == robot_id).first()
    if not robot:
        raise HTTPException(status_code=404, detail="robot_not_found")

    if body.name is not None:
        robot.name = body.name
    if body.ip is not None:
        robot.ip = body.ip
    if body.cmd_vel_topic is not None:
        robot.cmd_vel_topic = body.cmd_vel_topic
    if body.color is not None:
        robot.color = body.color
    if body.ssh_user is not None:
        robot.ssh_user = body.ssh_user
    if body.ssh_service is not None:
        robot.ssh_service = body.ssh_service

    db.commit()
    db.refresh(robot)
    return _to_dict(robot)


@router.delete("/robots/{robot_id}", tags=["Robots"])
def delete_robot(robot_id: str, db: Session = Depends(get_db)):
    robot = db.query(RobotModel).filter(RobotModel.id == robot_id).first()
    if not robot:
        raise HTTPException(status_code=404, detail="robot_not_found")
    db.delete(robot)
    db.commit()
    return {"ok": True}
