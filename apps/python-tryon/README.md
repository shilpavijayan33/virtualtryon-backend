# Python Try-On Service

Planned Python service responsibilities:

- image preprocessing
- model inference
- try-on output generation
- health checks

Recommended stack:

- `FastAPI`
- `PyTorch`
- `CatVTON` or a swappable provider implementation

Current implementation:

- `TRYON_PROVIDER=mock` keeps the service on the local SVG preview generator
- `TRYON_PROVIDER=catvton` switches to the CatVTON provider boundary
- `CATVTON_ENABLED=true` is required before the CatVTON provider will stop falling back to mock output

Relevant environment variables:

- `TRYON_PROVIDER=mock|catvton`
- `TRYON_SERVICE_PORT=8000`
- `CATVTON_ENABLED=false`
- `CATVTON_MODEL_PATH=/absolute/path/to/catvton/weights`
- `CATVTON_DEVICE=cpu|cuda`
- `CATVTON_COMMAND=python scripts/catvton_runner.py --person {person_image} --garment {garment_image} --output {output_image} --model-path {model_path} --device {device}`
- `CATVTON_TIMEOUT_SECONDS=180`

Current status:

- The CatVTON integration point is scaffolded behind the provider interface
- The provider can now invoke an external CatVTON command if the local model environment is installed
- The service downloads or resolves input assets to local files before execution
- The command must write an image to `{output_image}` so the service can return it
- `scripts/catvton_runner.py` provides a stable local command wrapper for initial setup and later runtime handoff

## Local Run Workflow

1. Copy `apps/python-tryon/.env.example` to `apps/python-tryon/.env.local`
2. Create the local virtual environment from the repo root:
   - `npm run setup:python-tryon`
3. Start the service from the repo root with:
   - `npm run dev:python-tryon`
4. Check runtime health from the repo root with:
   - `npm run check:python-tryon`

The health command will print the full provider readiness payload, including missing
CatVTON model path, command placeholders, executable resolution, and timeout settings.

The run script prefers `apps/python-tryon/.venv/bin/python` automatically when it exists.
