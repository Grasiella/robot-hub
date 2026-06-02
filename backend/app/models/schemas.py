from typing import List, Optional

from pydantic import BaseModel


class StartAlgorithmRequest(BaseModel):
    robot_ids: List[int]
    algorithm: str
    config: Optional[dict] = None


class StopAlgorithmRequest(BaseModel):
    robot_ids: List[int]
    algorithm: str


class ManualCommandRequest(BaseModel):
    robot_id: int
    linear: float
    angular: float


class CreateSessionRequest(BaseModel):
    robot_ids: List[int]


class SessionResponse(BaseModel):
    session_id: str
    robot_ids: List[int]
