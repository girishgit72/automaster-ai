from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "AutoMaster AI"
    environment: str = "development"
    secret_key: str = "development-secret-change-this-before-use-123456"
    access_token_expire_minutes: int = 60
    database_url: str = "sqlite:///./automaster_dev.db"
    mongodb_url: str = "mongodb://127.0.0.1:27017"
    mongodb_database: str = "automaster_ai"
    openai_api_key: str = ""
    openai_model: str = "gpt-4.1-mini"
    frontend_origin: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

settings = Settings()
