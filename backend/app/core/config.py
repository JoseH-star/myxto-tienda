from pydantic_settings import BaseSettings
from typing import List
import secrets


class Settings(BaseSettings):
    APP_NAME: str = "MYXTO API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    SECRET_KEY: str = secrets.token_urlsafe(32)

    DATABASE_URL: str = "postgresql://user:pass@localhost/myxto_db"
    DATABASE_URL_ASYNC: str = "postgresql+asyncpg://user:pass@localhost/myxto_db"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    ALGORITHM: str = "HS256"

    ALLOWED_ORIGINS: List[str] = ["http://localhost:5173"]

    REDIS_URL: str = "redis://localhost:6379"

    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASSWORD: str = ""
    FROM_EMAIL: str = "noreply@myxto.co"

    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE: int = 5 * 1024 * 1024

    WOMPI_PUBLIC_KEY: str = ""
    WOMPI_PRIVATE_KEY: str = ""
    WOMPI_WEBHOOK_SECRET: str = ""
    WOMPI_SANDBOX: bool = True
    WOMPI_BASE_URL: str = "https://sandbox.wompi.co/v1"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
