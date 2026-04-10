# CatVTON Setup Contract

This project now supports a CatVTON execution contract through:

- `TRYON_PROVIDER=catvton`
- `CATVTON_ENABLED=true`
- `CATVTON_MODEL_PATH=/absolute/path/to/model`
- `CATVTON_DEVICE=cuda`
- `CATVTON_COMMAND=...`

## Command Contract

The Python service will format `CATVTON_COMMAND` using these placeholders:

- `{person_image}`
- `{garment_image}`
- `{output_image}`
- `{model_path}`
- `{device}`

Your command must:

1. accept the resolved local file paths for the person and garment images
2. write an output image to `{output_image}`
3. exit with code `0` on success
4. print useful stderr/stdout on failure

## Recommended Wrapper

This repository now includes a stable wrapper at:

- `apps/python-tryon/scripts/catvton_runner.py`

Recommended `CATVTON_COMMAND`:

```bash
CATVTON_COMMAND='python /absolute/path/to/apps/python-tryon/scripts/catvton_runner.py \
  --person {person_image} \
  --garment {garment_image} \
  --output {output_image} \
  --model-path {model_path} \
  --device {device}'
```

That wrapper gives the FastAPI service one consistent command contract.

In its default mode, it copies the person image to the output so you can verify:

- placeholder formatting
- file resolution
- permissions
- output writing

before plugging in the real CatVTON runtime.

## Example Direct Template

```bash
CATVTON_COMMAND='python /opt/catvton/inference.py \
  --person {person_image} \
  --garment {garment_image} \
  --output {output_image} \
  --model-path {model_path} \
  --device {device}'
```

## Wrapper With Real Runtime

Once the real CatVTON environment exists, keep using the wrapper and pass the actual
runtime command through `--runtime-command`:

```bash
CATVTON_COMMAND='python /absolute/path/to/apps/python-tryon/scripts/catvton_runner.py \
  --person {person_image} \
  --garment {garment_image} \
  --output {output_image} \
  --model-path {model_path} \
  --device {device} \
  --runtime-command "python /opt/catvton/inference.py --person {person} --garment {garment} --output {output} --model-path {model_path} --device {device}"'
```

Supported wrapper placeholders inside `--runtime-command`:

- `{person}`
- `{garment}`
- `{output}`
- `{model_path}`
- `{device}`

## Operational Notes

- The service downloads remote asset URLs into temporary local files before executing the command.
- If `TRYON_PROVIDER=catvton` but `CATVTON_ENABLED=false`, the service falls back to the mock provider.
- If `CATVTON_ENABLED=true` but `CATVTON_COMMAND` is empty, the provider returns an explicit configuration error.
- The Nest API should point to this service with `TRYON_SERVICE_URL`.

## Expected Local Flow

1. Copy `apps/python-tryon/.env.example` to `apps/python-tryon/.env.local`.
2. Set `TRYON_PROVIDER=catvton`.
3. Set `CATVTON_ENABLED=true`.
4. Set `CATVTON_MODEL_PATH`.
5. Set `CATVTON_COMMAND`.
6. Start the Python service with `npm run dev:python-tryon`.
7. Run `npm run check:python-tryon` and confirm the provider reports `ready: true`.
8. Trigger a try-on request from the web app.

## Recommended Ordered Activation

Use this sequence to reduce setup risk:

1. Start with the wrapper only.
   - Keep `TRYON_PROVIDER=catvton`
   - Set `CATVTON_ENABLED=true`
   - Point `CATVTON_COMMAND` to `scripts/catvton_runner.py`
   - Do not pass `--runtime-command` yet
2. Run `npm run check:python-tryon`
   - Confirm there are no missing placeholder or path issues
3. Submit one try-on request
   - The wrapper should write an output image using copy mode
4. Add the real CatVTON runtime through `--runtime-command`
5. Run `npm run check:python-tryon` again
6. Submit another try-on request and inspect the admin debug payload

## Current Limitation

The repository does not yet bundle the actual CatVTON model/runtime. This document defines the exact interface the runtime must satisfy.
