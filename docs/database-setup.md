# Database Setup

## Purpose

This document explains how to bootstrap the database locally for the Virtual Try-On platform.

## Prerequisites

- PostgreSQL running locally
- `DATABASE_URL` set in your environment
- dependencies installed with `npm install`

## Environment

Use the values in:

- [env.example](/home/wac/virtual-tryon/packages/config/env.example)

At minimum set:

- `DATABASE_URL`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

## Commands

From the repo root:

```bash
npm run db:generate --workspace=@apps/api
npm run db:push --workspace=@apps/api
npm run db:seed --workspace=@apps/api
```

## What Seed Does

The seed script will create or update:

- one admin account
- default categories
- sample products

Admin defaults:

- email comes from `ADMIN_EMAIL`
- password comes from `ADMIN_PASSWORD`

Fallback defaults if env vars are not set:

- `admin@virtualtryon.local`
- `ChangeMe123!`

## Notes

- the seed is idempotent and safe to rerun during development
- `db push` is fine for early development
- for production and team collaboration, add versioned Prisma migrations next

## Recommended Next Step

After local setup is working, we should add:

- Prisma migration files
- a `docker-compose` setup for PostgreSQL and Redis
- separate `development`, `staging`, and `production` database workflows
