# Virtual Try-On Platform

Monorepo scaffold for the Virtual Try-On E-commerce Platform.

## Apps

- `apps/web` - customer storefront
- `apps/admin` - admin panel
- `apps/api` - NestJS backend API
- `apps/python-tryon` - Python inference service

## Packages

- `packages/types` - shared TypeScript types
- `packages/config` - shared configuration and environment templates

## Current Status

This repository currently contains:

- architecture and implementation docs
- base monorepo structure
- starter app manifests

The repo now includes starter application code for:

- `Next.js` web app
- `Next.js` admin app
- `NestJS` API app
- `FastAPI` Python try-on service

Install dependencies from the repo root with `npm install`.

## Local Commands

- `npm run build` - build all Node apps
- `npm run infra:up` - start PostgreSQL and Redis with Docker
- `npm run infra:down` - stop local PostgreSQL and Redis
- `npm run db:push` - push the Prisma schema to the local database
- `npm run db:seed` - seed the local database
- `npm run stack:up` - build and start the full container stack
- `npm run stack:down` - stop the full container stack
- `npm run dev:api` - start the Nest API on `3002`
- `npm run dev:web` - start the storefront on `3000`
- `npm run dev:admin` - start the admin app on `3001`
- `npm run dev:python-tryon` - start the FastAPI try-on service locally
- `npm run check:python-tryon` - print the try-on provider readiness payload

Detailed local setup is documented in [docs/local-development.md](/home/wac/virtual-tryon/docs/local-development.md).
Container startup is documented in [docs/deployment-containers.md](/home/wac/virtual-tryon/docs/deployment-containers.md).
