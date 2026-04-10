# Container Deployment

## Overview

This repository now includes container definitions for:

- [apps/api/Dockerfile](/home/wac/virtual-tryon/apps/api/Dockerfile)
- [apps/web/Dockerfile](/home/wac/virtual-tryon/apps/web/Dockerfile)
- [apps/admin/Dockerfile](/home/wac/virtual-tryon/apps/admin/Dockerfile)
- [apps/python-tryon/Dockerfile](/home/wac/virtual-tryon/apps/python-tryon/Dockerfile)
- [docker-compose.stack.yml](/home/wac/virtual-tryon/docker-compose.stack.yml)

## Required Environment Files

Before starting the full stack:

1. copy [/.env.example](/home/wac/virtual-tryon/.env.example) to `.env`
2. copy [apps/python-tryon/.env.example](/home/wac/virtual-tryon/apps/python-tryon/.env.example) to `apps/python-tryon/.env.local`

## Full Stack Startup

```bash
docker compose -f docker-compose.stack.yml up --build
```

Services:

- web: `http://localhost:3000`
- admin: `http://localhost:3001`
- api: `http://localhost:3002/api/v1`
- python try-on: `http://localhost:8000`
- postgres: `localhost:5432`
- redis: `localhost:6379`

## Database Preparation

The compose file starts PostgreSQL, but the schema still needs to be applied:

```bash
npm run db:push
npm run db:seed
```

Run those after the database is reachable.

## CatVTON Runtime Notes

The Python container includes the FastAPI service and wrapper script, but not the actual
CatVTON model/runtime. To enable real inference:

1. install the CatVTON runtime requirements in the Python image or base machine
2. mount or bake in the model files
3. set `TRYON_PROVIDER=catvton`
4. set `CATVTON_ENABLED=true`
5. set `CATVTON_MODEL_PATH`
6. set `CATVTON_COMMAND`

Until then, the service can remain on the mock provider or wrapper-based fallback mode.

## Recommended Production Direction

For real production use, keep this split:

- `web` and `admin` behind a reverse proxy
- `api` as a separate service
- `python-tryon` on a machine with the right CPU/GPU profile
- PostgreSQL and Redis as managed services when possible

This compose setup is a strong deployment-shaped baseline, but managed infrastructure is still the better long-term production path.
