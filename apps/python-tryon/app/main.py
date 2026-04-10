from fastapi import FastAPI
from app.provider_factory import get_provider
from app.schemas import TryOnGenerateRequest, TryOnGenerateResponse


app = FastAPI(title="Virtual Try-On Service", version="0.1.0")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/health/inference-check")
def inference_check() -> dict[str, object]:
    provider = get_provider()
    status = provider.health()
    status["status"] = "ready" if status.get("ready") else "degraded"
    return status


@app.post("/tryon/generate")
def generate_tryon_preview(payload: TryOnGenerateRequest) -> TryOnGenerateResponse:
    provider = get_provider()
    return provider.generate(payload)
