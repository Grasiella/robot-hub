import time
from typing import List

from core.services.state import LEASE_TIMEOUT_SECONDS, ROBOT_LEASES, STATE_LOCK

from models.session import LeaseInfo


class LeaseService:
    def claim_robot(self, robot_id: str, sid: str) -> LeaseInfo | None:
        now = time.time()

        with STATE_LOCK:
            self._prune_expired()

            lease = ROBOT_LEASES.get(robot_id)

            if lease and lease.expires_at > now and lease.owner_sid != sid:
                return None

            ROBOT_LEASES[robot_id] = LeaseInfo(
                owner_sid=sid,
                expires_at=now + LEASE_TIMEOUT_SECONDS,
            )

            return ROBOT_LEASES[robot_id]

    def release_robot(self, robot_id: str, sid: str) -> bool:
        with STATE_LOCK:
            lease = ROBOT_LEASES.get(robot_id)
            if lease and lease.owner_sid == sid:
                ROBOT_LEASES.pop(robot_id, None)
                return True
        return False

    def release_all_robots(self, sid: str) -> List[str]:
        released = []
        with STATE_LOCK:
            self._prune_expired()
            robot_ids = [
                rid
                for rid, lease in ROBOT_LEASES.items()
                if lease.owner_sid == sid
            ]
            for rid in robot_ids:
                ROBOT_LEASES.pop(rid, None)
                released.append(rid)
        return released

    def heartbeat_robot(self, robot_id: str, sid: str) -> bool:
        now = time.time()
        with STATE_LOCK:
            self._prune_expired()
            lease = ROBOT_LEASES.get(robot_id)
            if lease and lease.owner_sid == sid:
                lease.expires_at = now + LEASE_TIMEOUT_SECONDS
                return True
        return False

    def get_owned_robots(self, sid: str) -> List[str]:
        now = time.time()
        with STATE_LOCK:
            self._prune_expired()
            return sorted(
                [
                    robot_id
                    for robot_id, lease in ROBOT_LEASES.items()
                    if lease.owner_sid == sid and now < lease.expires_at
                ]
            )

    def has_lease(self, robot_id: str, sid: str) -> bool:
        now = time.time()
        with STATE_LOCK:
            lease = ROBOT_LEASES.get(str(robot_id))
            return (
                lease is not None
                and lease.owner_sid == sid
                and now < lease.expires_at
            )

    def _prune_expired(self):
        now = time.time()
        expired = [
            robot_id
            for robot_id, lease in ROBOT_LEASES.items()
            if now >= lease.expires_at
        ]
        for robot_id in expired:
            ROBOT_LEASES.pop(robot_id, None)

    @property
    def LEASE_TIMEOUT_SECONDS(self):
        return LEASE_TIMEOUT_SECONDS
