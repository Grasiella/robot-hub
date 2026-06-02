from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional


@dataclass
class SessionInfo:
    created_at: float
    local_emergency: bool


def iso_utc(ts: Optional[float]) -> Optional[str]:
    if ts is None:
        return None
    return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()
