from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    google_client_id: str
    google_client_secret: str
    google_redirect_uri: str
    frontend_url: str = "http://localhost:5173"
    state_secret: str
    database_url: str = "sqlite:///./archaeoai.db"
    cookie_secure: bool = False
    session_idle_minutes: int = 30
    session_absolute_hours: int = 12
    allowed_hd: str = ""

    @property
    def allowed_domains(self) -> set[str]:
        return {d.strip().lower() for d in self.allowed_hd.split(",") if d.strip()}


settings = Settings()
