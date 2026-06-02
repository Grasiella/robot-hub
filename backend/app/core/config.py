from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    port: int = 8000
    lease_timeout: int = 12
    public_url: str | None = None


settings = Settings()
