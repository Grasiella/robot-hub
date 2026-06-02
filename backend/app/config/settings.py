from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    ROSBRIDGE_URL: str = "ws://192.168.178.141:9090"


settings = Settings()
