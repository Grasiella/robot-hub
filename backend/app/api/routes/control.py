import asyncio
from typing import List

from core.entities.session import iso_utc
from core.services import LeaseService, RobotService, SessionService
from core.services.session_service import SESSION_COOKIE
from infrastructure.database.models import RobotModel
from infrastructure.database.session import get_db

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

robot_service = RobotService()
lease_service = LeaseService()
session_service = SessionService()
router = APIRouter()


class ClaimBody(BaseModel):
    robot_id: str


class ReleaseBody(BaseModel):
    robot_ids: List[str] = []


class HeartbeatBody(BaseModel):
    robot_ids: List[str] = []


class CmdVelBody(BaseModel):
    robot_id: str
    linear: float = 0.0
    angular: float = 0.0


class AlgorithmBody(BaseModel):
    robot_ids: List[str]
    algorithm: str


def _resolve_session(request: Request):
    existing_sid = request.headers.get("X-Leo-Session") or request.cookies.get(
        SESSION_COOKIE
    )
    remote_address = request.client.host if request.client else "127.0.0.1"
    host_header = request.headers.get("host")
    sid, session, _ = session_service.get_or_create_session(
        remote_address=remote_address,
        host_header=host_header,
        existing_sid=existing_sid,
    )
    return sid, session


@router.post("/control/claim", tags=["Control"])
def claim(request: Request, response: Response, body: ClaimBody):
    robot_id = body.robot_id.strip()
    if not robot_id:
        raise HTTPException(status_code=400, detail="missing_robot_id")

    sid, _ = _resolve_session(request)
    lease = lease_service.claim_robot(robot_id, sid)

    if lease is None:
        raise HTTPException(status_code=409, detail="robot_busy")

    response.set_cookie(
        key=SESSION_COOKIE, value=sid, path="/", httponly=True, samesite="lax"
    )
    return {
        "ok": True,
        "session_id": sid,
        "robot_id": robot_id,
        "lease_expires_at": iso_utc(lease.expires_at),
    }


@router.post("/control/release", tags=["Control"])
def release(request: Request, response: Response, body: ReleaseBody):
    sid, _ = _resolve_session(request)

    if body.robot_ids:
        for rid in body.robot_ids:
            lease_service.release_robot(rid, sid)
        released = body.robot_ids
    else:
        released = lease_service.release_all_robots(sid)

    response.set_cookie(
        key=SESSION_COOKIE, value=sid, path="/", httponly=True, samesite="lax"
    )
    return {"ok": True, "released": sorted(released)}


@router.post("/control/heartbeat", tags=["Control"])
def heartbeat(request: Request, response: Response, body: HeartbeatBody):
    sid, _ = _resolve_session(request)
    refreshed = [
        rid
        for rid in body.robot_ids
        if lease_service.heartbeat_robot(rid, sid)
    ]

    response.set_cookie(
        key=SESSION_COOKIE, value=sid, path="/", httponly=True, samesite="lax"
    )
    return {"ok": True, "refreshed": refreshed}


@router.post("/control/cmd_vel", tags=["Control"])
def cmd_vel(request: Request, body: CmdVelBody, db: Session = Depends(get_db)):
    sid, _ = _resolve_session(request)

    if not lease_service.has_lease(str(body.robot_id), sid):
        raise HTTPException(status_code=403, detail="no_lease")

    try:
        robot_service.send_cmd_vel(db, body.robot_id, body.linear, body.angular)
    except Exception as e:
        print(f"[cmd_vel] ERROR {type(e).__name__}: {e}")
        raise HTTPException(
            status_code=503,
            detail=f"robot_unreachable: {type(e).__name__}: {e}",
        )
    return {"ok": True}


@router.post("/control/start_algorithm", tags=["Control"])
def start_algorithm(body: AlgorithmBody, db: Session = Depends(get_db)):
    for rid in body.robot_ids:
        try:
            robot_service.start_algorithm(db, rid, body.algorithm)
        except OSError as e:
            raise HTTPException(
                status_code=503, detail=f"robot_unreachable: {e}"
            )
    return {"ok": True}


@router.post("/control/stop_algorithm", tags=["Control"])
def stop_algorithm(body: AlgorithmBody, db: Session = Depends(get_db)):
    for rid in body.robot_ids:
        try:
            robot_service.stop_algorithm(db, rid, body.algorithm)
        except OSError as e:
            raise HTTPException(
                status_code=503, detail=f"robot_unreachable: {e}"
            )
    return {"ok": True}


class StartRosbridgeBody(BaseModel):
    robot_ids: List[str]


@router.post("/control/start_rosbridge", tags=["Control"])
async def start_rosbridge(body: StartRosbridgeBody, db: Session = Depends(get_db)):
    async def _start_one(rid: str, ssh_user: str, ip: str, ssh_service: str) -> tuple[str, dict]:
        try:
            proc = await asyncio.create_subprocess_exec(
                "ssh",
                "-o", "StrictHostKeyChecking=no",
                "-o", "ConnectTimeout=5",
                f"{ssh_user}@{ip}",
                f"sudo systemctl restart {ssh_service}",
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
            )
            _, stderr = await asyncio.wait_for(proc.communicate(), timeout=15.0)
            if proc.returncode == 0:
                return rid, {"ok": True}
            return rid, {"ok": False, "error": stderr.decode().strip()}
        except asyncio.TimeoutError:
            return rid, {"ok": False, "error": "timeout"}
        except Exception as e:
            return rid, {"ok": False, "error": str(e)}

    tasks = []
    results = {}
    for rid in body.robot_ids:
        robot = db.query(RobotModel).filter(RobotModel.id == rid).first()
        if robot is None or robot.ssh_user is None or robot.ssh_service is None:
            results[rid] = {"ok": False, "error": "no_ssh_config"}
        else:
            tasks.append(_start_one(rid, robot.ssh_user, robot.ip, robot.ssh_service))

    if tasks:
        pairs = await asyncio.gather(*tasks)
        results.update(dict(pairs))

    return {"results": results}


class EmergencyStopBody(BaseModel):
    robot_ids: List[str]


@router.post("/control/emergency_stop", tags=["Control"])
def emergency_stop(body: EmergencyStopBody, db: Session = Depends(get_db)):
    for rid in body.robot_ids:
        try:
            robot_service.emergency_stop(db, rid)
        except Exception:
            pass
    return {"ok": True}
