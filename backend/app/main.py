from api.routes import (
    connect_router,
    control_router,
    emergency_router,
    robots_router,
    session_router,
)
from infrastructure.database.base import Base
from infrastructure.database.models import RobotModel
from infrastructure.database.session import SessionLocal, engine

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

DEFAULT_ROBOTS = [
    {
        "id": "purple",
        "name": "Purple",
        "color": "#a855f7",
        "ip": "192.168.178.101",
        "cmd_vel_topic": "/cmd_vel",
        "ssh_user": "jetson-01",
        "ssh_service": "jetson-01-rosbridge.service",
    },
    {
        "id": "green",
        "name": "Green",
        "color": "#16a34a",
        "ip": "192.168.178.102",
        "cmd_vel_topic": "/cmd_vel",
        "ssh_user": "jetson-02",
        "ssh_service": "jetson-02-rosbridge.service",
    },
    {
        "id": "red",
        "name": "Red",
        "color": "#dc2626",
        "ip": "192.168.178.103",
        "cmd_vel_topic": "/rob_1/cmd_vel",
        "ssh_user": "jetson-03",
        "ssh_service": "jetson-03-rosbridge.service",
    },
    {
        "id": "blue",
        "name": "Blue",
        "color": "#2563eb",
        "ip": "192.168.178.104",
        "cmd_vel_topic": "/rob_2/cmd_vel",
        "ssh_user": "jetson-04",
        "ssh_service": "jetson-04-rosbridge.service",
    },
    {
        "id": "yellow",
        "name": "Yellow",
        "color": "#f59e0b",
        "ip": "192.168.178.105",
        "cmd_vel_topic": "/rob_3/cmd_vel",
        "ssh_user": None,
        "ssh_service": None,
    },
]


def _init_db():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(RobotModel).count() == 0:
            for r in DEFAULT_ROBOTS:
                db.add(RobotModel(**r))
            db.commit()
            print("[DB] Seeded default robots.")
    finally:
        db.close()


_init_db()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*", "X-Leo-Session"],
)

app.include_router(session_router, prefix="/api")
app.include_router(control_router, prefix="/api")
app.include_router(connect_router, prefix="/api")
app.include_router(emergency_router, prefix="/api")
app.include_router(robots_router, prefix="/api")
