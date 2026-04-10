import mimetypes
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import urlparse
from urllib.request import urlopen


APP_DIR = Path(__file__).resolve().parents[2]
REPO_ROOT = APP_DIR.parents[1]


def resolve_repo_asset_path(source: str) -> Path | None:
    normalized_path = urlparse(source).path if "://" in source else source

    # Uploaded customer images are written by the storefront app.
    if normalized_path.startswith("/uploads/customers/"):
        candidate = REPO_ROOT / "apps" / "web" / "public" / normalized_path.lstrip("/")
        return candidate if candidate.exists() else None

    # Uploaded product images are written by the admin app.
    if normalized_path.startswith("/uploads/products/"):
        candidate = REPO_ROOT / "apps" / "admin" / "public" / normalized_path.lstrip("/")
        return candidate if candidate.exists() else None

    # Seeded catalog and landing assets live in the storefront public directory.
    if normalized_path.startswith(("/catalog/", "/landing/")):
        candidate = REPO_ROOT / "apps" / "web" / "public" / normalized_path.lstrip("/")
        return candidate if candidate.exists() else None

    return None


def read_asset_bytes(source: str) -> tuple[bytes, str]:
    local_repo_asset = resolve_repo_asset_path(source)
    if local_repo_asset is not None:
        return (
            local_repo_asset.read_bytes(),
            mimetypes.guess_type(local_repo_asset.name)[0] or "application/octet-stream",
        )

    parsed = urlparse(source)

    if parsed.scheme in {"http", "https"}:
        with urlopen(source) as response:
            return (
                response.read(),
                response.headers.get_content_type() or "application/octet-stream",
            )

    if parsed.scheme == "file":
        path = Path(parsed.path)
        return (
            path.read_bytes(),
            mimetypes.guess_type(path.name)[0] or "application/octet-stream",
        )

    path = Path(source)
    if path.exists():
        return (
            path.read_bytes(),
            mimetypes.guess_type(path.name)[0] or "application/octet-stream",
        )

    raise ValueError(f"Unsupported asset source: {source}")


def prepare_input_asset(source: str, suffix: str = ".img") -> str:
    local_repo_asset = resolve_repo_asset_path(source)
    if local_repo_asset is not None:
        return str(local_repo_asset.resolve())

    parsed = urlparse(source)

    if parsed.scheme in {"http", "https"}:
        data, _ = read_asset_bytes(source)

        with NamedTemporaryFile(delete=False, suffix=suffix) as temp_file:
            temp_file.write(data)
            return temp_file.name

    if parsed.scheme == "file":
        return parsed.path

    if source.startswith("/"):
        return source

    path = Path(source)
    if path.exists():
        return str(path.resolve())

    raise ValueError(f"Unsupported asset source: {source}")
