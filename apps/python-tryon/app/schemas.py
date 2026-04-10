from pydantic import BaseModel


class TryOnGenerateRequest(BaseModel):
    requestId: str
    userImageUrl: str
    productName: str
    productImageUrl: str


class TryOnGenerateResponse(BaseModel):
    outputUrl: str
    processingTimeMs: int
    metadata: dict[str, object]
