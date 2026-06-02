from threading import Lock


SESSIONS = {}
ROBOT_LEASES = {}

EMERGENCY_LATCH = {
    "active": False,
    "set_at": None,
}

STATE_LOCK = Lock()
LEASE_TIMEOUT_SECONDS = 12
