from functools import lru_cache
from os import getenv


class Settings:
    def __init__(self) -> None:
        self.provider = getenv("TRYON_PROVIDER", "mock").strip().lower() or "mock"
        self.catvton_enabled = getenv("CATVTON_ENABLED", "false").lower() == "true"
        self.catvton_model_path = getenv("CATVTON_MODEL_PATH", "").strip()
        self.catvton_device = getenv("CATVTON_DEVICE", "cpu").strip() or "cpu"
        self.catvton_command = getenv("CATVTON_COMMAND", "").strip()
        self.catvton_timeout_seconds = int(
            getenv("CATVTON_TIMEOUT_SECONDS", "180").strip() or "180"
        )


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
