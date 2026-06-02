from pydantic import BaseModel


class SessionInfo(BaseModel):
    created_at: float
    local_emergency: bool


class LeaseInfo(BaseModel):
    owner_sid: str
    expires_at: float
