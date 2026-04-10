# Local Development

## 1. Environment Files

Create these files before starting the apps:

- copy [/.env.example](/home/wac/virtual-tryon/.env.example) to `.env`
- copy [apps/python-tryon/.env.example](/home/wac/virtual-tryon/apps/python-tryon/.env.example) to `apps/python-tryon/.env.local`

## 2. Start Local Infrastructure

From the repo root:

```bash
npm run infra:up
```

This starts:

- PostgreSQL on `localhost:5433`
- Redis on `localhost:6379`

To stop infrastructure:

```bash
npm run infra:down
```

## 3. Prepare the Database

From the repo root:

```bash
npm run db:push
npm run db:seed
```

## 4. Start the Apps

Before starting the Python try-on service for the first time:

```bash
npm run setup:python-tryon
```

Run these in separate terminals as needed:

```bash
npm run dev:api
npm run dev:web
npm run dev:admin
npm run dev:python-tryon
```

Default ports:

- storefront: `http://localhost:3000`
- admin: `http://localhost:3001`
- API: `http://localhost:3002`
- Python try-on: `http://localhost:8000`

## 5. Check Try-On Runtime Readiness

```bash
npm run check:python-tryon
```

That command prints the provider readiness payload, including CatVTON validation issues if the real runtime is not configured yet.

## 6. Suggested Startup Order

1. `npm run infra:up`
2. `npm run db:push`
3. `npm run db:seed`
4. `npm run dev:api`
5. `npm run dev:web`
6. `npm run dev:admin`
7. `npm run dev:python-tryon`
8. `npm run check:python-tryon`

## 7. CatVTON Activation

Once the local CatVTON runtime is installed:

1. update `apps/python-tryon/.env.local`
2. set `TRYON_PROVIDER=catvton`
3. set `CATVTON_ENABLED=true`
4. set `CATVTON_MODEL_PATH`
5. set `CATVTON_COMMAND`
6. restart the Python service
7. run `npm run check:python-tryon`
