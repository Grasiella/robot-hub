import time
from typing import Optional

from core.services.state import EMERGENCY_LATCH, ROBOT_LEASES, STATE_LOCK


class EmergencyService:
    def activate_emergency(self):
        with STATE_LOCK:
            EMERGENCY_LATCH["active"] = True
            EMERGENCY_LATCH["set_at"] = time.time()
            ROBOT_LEASES.clear()

    def clear_emergency(self):
        with STATE_LOCK:
            EMERGENCY_LATCH["active"] = False
            EMERGENCY_LATCH["set_at"] = None

    def is_emergency_active(self) -> bool:
        return bool(EMERGENCY_LATCH["active"])

    def get_emergency_set_at(self) -> Optional[float]:
        return EMERGENCY_LATCH["set_at"]
