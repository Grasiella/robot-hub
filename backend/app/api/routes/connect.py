import io
import os
import socket

from fastapi import APIRouter, Request
from fastapi.responses import Response

try:
    import qrcode
except ImportError:
    qrcode = None

router = APIRouter()


def _detect_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("8.8.8.8", 80))
            ip = sock.getsockname()[0]
            if ip and ip != "127.0.0.1":
                return ip
    except Exception:
        pass
    return "127.0.0.1"


@router.get("/connect_info", tags=["Connect"])
def get_connect_info(request: Request):
    host = request.headers.get("host", "")
    port = host.split(":")[1] if ":" in host else "8000"

    public_override = os.getenv("LEO_WEB_PUBLIC_URL", "").strip()
    phone_url = (
        public_override
        if public_override
        else f"http://{_detect_lan_ip()}:{port}"
    )

    return {
        "phone_url": phone_url,
        "localhost_url": f"http://localhost:{port}",
        "qr_local_generator": qrcode is not None,
    }


@router.get("/qr", tags=["Connect"])
def get_qr(url: str = ""):
    if not url.strip():
        return Response(
            content='{"ok":false,"error":"missing_url"}',
            status_code=400,
            media_type="application/json",
        )
    if qrcode is None:
        return Response(
            content='{"ok":false,"error":"qr_generator_unavailable"}',
            status_code=503,
            media_type="application/json",
        )

    img = qrcode.make(url.strip())
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return Response(content=buffer.getvalue(), media_type="image/png")
