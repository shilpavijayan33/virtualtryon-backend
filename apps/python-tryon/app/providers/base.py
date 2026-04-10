from abc import ABC, abstractmethod

from app.schemas import TryOnGenerateRequest, TryOnGenerateResponse


class TryOnProvider(ABC):
    name = "base"

    @abstractmethod
    def health(self) -> dict[str, object]:
        raise NotImplementedError

    @abstractmethod
    def generate(self, payload: TryOnGenerateRequest) -> TryOnGenerateResponse:
        raise NotImplementedError
