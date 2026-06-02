from core.services import EmergencyService, SessionService

from fastapi import APIRouter, HTTPException, Request, Response

router = APIRouter()
emergency_service = EmergencyService()
session_service = SessionService()


@router.post("/emergency/activate", tags=["Emergency"])
def activate_emergency_endpoint(request: Request, response: Response):
    remote_address = request.client.host if request.client else "127.0.0.1"
    host_header = request.headers.get("host")
    existing_sid = request.cookies.get(session_service.SESSION_COOKIE)

    sid, session, _ = session_service.get_or_create_session(
        remote_address=remote_address,
        host_header=host_header,
        existing_sid=existing_sid,
    )

    if not session.local_emergency:
        raise HTTPException(status_code=403, detail="local_only")

    emergency_service.activate_emergency()

    response.set_cookie(
        key=session_service.SESSION_COOKIE,
        value=sid,
        path="/",
        httponly=True,
        samesite="lax",
    )

    return {"ok": True}


@router.post("/emergency/clear", tags=["Emergency"])
def clear_emergency_endpoint(request: Request, response: Response):
    remote_address = request.client.host if request.client else "127.0.0.1"
    host_header = request.headers.get("host")
    existing_sid = request.cookies.get(session_service.SESSION_COOKIE)

    sid, session, _ = session_service.get_or_create_session(
        remote_address=remote_address,
        host_header=host_header,
        existing_sid=existing_sid,
    )

    if not session.local_emergency:
        raise HTTPException(status_code=403, detail="local_only")

    emergency_service.clear_emergency()

    response.set_cookie(
        key=session_service.SESSION_COOKIE,
        value=sid,
        path="/",
        httponly=True,
        samesite="lax",
    )

    return {"ok": True}
