from core.entities.session import iso_utc
from core.services.emergency_service import EmergencyService
from core.services.lease_service import LeaseService
from core.services.session_service import SESSION_COOKIE, SessionService

from fastapi import APIRouter, Query, Request, Response

router = APIRouter()
session_service = SessionService()
lease_service = LeaseService()
emergency_service = EmergencyService()


@router.get("/session", tags=["Session"])
def get_session(
    request: Request, response: Response, renew: bool = Query(False)
):
    remote_address = request.client.host if request.client else "127.0.0.1"
    host_header = request.headers.get("host")

    existing_sid = request.cookies.get(SESSION_COOKIE)

    sid, session, is_new = session_service.get_or_create_session(
        remote_address=remote_address,
        host_header=host_header,
        force_new=renew,
        existing_sid=existing_sid,
    )

    owned_robot_ids = lease_service.get_owned_robots(sid)

    payload = {
        "local_emergency": session.local_emergency,
        "lease_timeout_seconds": lease_service.LEASE_TIMEOUT_SECONDS,
        "created_at": iso_utc(session.created_at),
        "expired": emergency_service.is_emergency_active()
        and not session.local_emergency,
        "emergency_active": emergency_service.is_emergency_active(),
        "emergency_set_at": iso_utc(emergency_service.get_emergency_set_at()),
        "owned_robot_ids": owned_robot_ids,
    }

    if is_new or renew:
        response.set_cookie(
            key=SESSION_COOKIE,
            value=sid,
            path="/",
            httponly=True,
            samesite="lax",
        )

    return payload
