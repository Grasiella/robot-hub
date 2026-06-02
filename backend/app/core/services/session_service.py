import ipaddress
import secrets
import time
from typing import Optional, Tuple

from core.entities.session import SessionInfo
from core.services.state import SESSIONS, STATE_LOCK

SESSION_COOKIE = "leo_session"


class SessionService:
    def is_loopback(self, address: str) -> bool:
        try:
            return ipaddress.ip_address(address).is_loopback
        except ValueError:
            return address in {"127.0.0.1", "::1", "::ffff:127.0.0.1"}

    def host_header_is_loopback(self, raw_host: str) -> bool:
        host = (raw_host or "").strip().lower()
        if not host:
            return False
        if host.startswith("[") and "]" in host:
            host = host[1: host.index("]")]
        elif ":" in host:
            host = host.rsplit(":", 1)[0]
        return host in {"localhost", "127.0.0.1", "::1"}

    def is_local_access(
        self, remote_address: str, host_header: Optional[str] = None
    ) -> bool:
        return self.is_loopback(
            remote_address
        ) or self.host_header_is_loopback(host_header or "")

    def get_or_create_session(
        self,
        remote_address: str,
        host_header: Optional[str] = None,
        force_new: bool = False,
        existing_sid: Optional[str] = None,
    ) -> Tuple[str, SessionInfo, bool]:
        now = time.time()
        local = self.is_local_access(remote_address, host_header)

        with STATE_LOCK:
            session = SESSIONS.get(existing_sid) if existing_sid else None

            if (
                force_new
                or session is None
                or session.local_emergency != local
            ):
                sid = secrets.token_urlsafe(18)
                session = SessionInfo(created_at=now, local_emergency=local)
                SESSIONS[sid] = session
                return sid, session, True

            return existing_sid, session, False

    def get_session(self, session_id: str) -> Optional[SessionInfo]:
        return SESSIONS.get(session_id)

    def delete_session(self, session_id: str):
        SESSIONS.pop(session_id, None)
