import base64
from time import perf_counter
from urllib.parse import quote

from app.schemas import TryOnGenerateRequest, TryOnGenerateResponse
from app.utils.assets import read_asset_bytes

from .base import TryOnProvider


def build_data_url(source: str) -> str:
    data, content_type = read_asset_bytes(source)
    encoded = base64.b64encode(data).decode("ascii")
    return f"data:{content_type};base64,{encoded}"


def build_mock_preview_svg(payload: TryOnGenerateRequest) -> str:
    user_image = build_data_url(payload.userImageUrl)
    product_image = build_data_url(payload.productImageUrl)
    svg = f"""
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
      <rect width="1080" height="1350" fill="#f7f2ea"/>
      <rect x="72" y="72" width="936" height="1206" rx="40" fill="#fffaf2" stroke="#e5d5bf" stroke-width="4"/>
      <text x="540" y="180" text-anchor="middle" font-family="Georgia, serif" font-size="44" fill="#b4542b">
        Virtual Try-On Preview
      </text>
      <text x="540" y="252" text-anchor="middle" font-family="Georgia, serif" font-size="26" fill="#6b6257">
        Mock provider response for local integration
      </text>
      <rect x="130" y="330" width="360" height="740" rx="28" fill="#f2e7d8" stroke="#d9c4aa"/>
      <rect x="590" y="330" width="360" height="740" rx="28" fill="#f8efe4" stroke="#d9c4aa"/>
      <text x="310" y="420" text-anchor="middle" font-family="Verdana, sans-serif" font-size="28" fill="#1d1a16">
        User Image
      </text>
      <text x="770" y="420" text-anchor="middle" font-family="Verdana, sans-serif" font-size="28" fill="#1d1a16">
        Product Garment
      </text>
      <clipPath id="userImageClip">
        <rect x="150" y="450" width="320" height="560" rx="24"/>
      </clipPath>
      <clipPath id="productImageClip">
        <rect x="610" y="450" width="320" height="560" rx="24"/>
      </clipPath>
      <image
        href="{user_image}"
        x="150"
        y="450"
        width="320"
        height="560"
        preserveAspectRatio="xMidYMid slice"
        clip-path="url(#userImageClip)"
      />
      <image
        href="{product_image}"
        x="610"
        y="450"
        width="320"
        height="560"
        preserveAspectRatio="xMidYMid slice"
        clip-path="url(#productImageClip)"
      />
      <rect x="150" y="450" width="320" height="560" rx="24" fill="transparent" stroke="#d9c4aa"/>
      <rect x="610" y="450" width="320" height="560" rx="24" fill="transparent" stroke="#d9c4aa"/>
      <rect x="470" y="580" width="140" height="260" rx="70" fill="#fff2e2" stroke="#e6d0b3"/>
      <text x="540" y="662" text-anchor="middle" font-family="Verdana, sans-serif" font-size="20" fill="#8b5e34">
        Styled
      </text>
      <text x="540" y="698" text-anchor="middle" font-family="Verdana, sans-serif" font-size="20" fill="#8b5e34">
        Preview
      </text>
      <text x="540" y="760" text-anchor="middle" font-family="Verdana, sans-serif" font-size="72" fill="#b4542b">
        +
      </text>
      <text x="540" y="1130" text-anchor="middle" font-family="Verdana, sans-serif" font-size="30" fill="#1d1a16">
        {payload.productName}
      </text>
      <text x="540" y="1188" text-anchor="middle" font-family="Verdana, sans-serif" font-size="22" fill="#6b6257">
        Request {payload.requestId}
      </text>
      <text x="310" y="1046" text-anchor="middle" font-family="Verdana, sans-serif" font-size="20" fill="#6b6257">
        Customer upload
      </text>
      <text x="770" y="1046" text-anchor="middle" font-family="Verdana, sans-serif" font-size="20" fill="#6b6257">
        Product image
      </text>
    </svg>
    """.strip()
    return f"data:image/svg+xml;charset=UTF-8,{quote(svg)}"


class MockTryOnProvider(TryOnProvider):
    name = "mock"

    def health(self) -> dict[str, object]:
        return {
            "provider": self.name,
            "ready": True,
            "mode": "mock-preview",
        }

    def generate(self, payload: TryOnGenerateRequest) -> TryOnGenerateResponse:
        started_at = perf_counter()
        output_url = build_mock_preview_svg(payload)
        processing_time_ms = int((perf_counter() - started_at) * 1000)

        return TryOnGenerateResponse(
            outputUrl=output_url,
            processingTimeMs=processing_time_ms,
            metadata={
                "provider": self.name,
                "productName": payload.productName,
            },
        )
