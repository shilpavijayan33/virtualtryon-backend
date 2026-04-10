from app.config import get_settings
from app.providers import CatVTONProvider, MockTryOnProvider, TryOnProvider


def get_provider() -> TryOnProvider:
    settings = get_settings()

    if settings.provider == "catvton":
        return CatVTONProvider(settings)

    return MockTryOnProvider()
