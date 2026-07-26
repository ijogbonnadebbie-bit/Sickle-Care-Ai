# SickleCare AI deployment guide

## Overview
SickleCare AI is a React + TypeScript + Vite application with an Express preview server and Supabase-backed data services.

## Prerequisites
- Node.js 20+
- npm 10+
- Supabase project with auth, database, storage, and realtime enabled
- Environment variables configured in .env.local or deployment secrets

## Environment variables
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- GEMINI_API_KEY (if AI features are enabled)

## Local development
1. npm install
2. cp .env.example .env.local (if present) or add the required variables manually
3. npm run dev
4. Visit http://localhost:3000

## Production build
1. npm ci
2. npm run build
3. node dist/server.cjs

## Operational notes
- Use the Supabase migration files to provision schema, policies, and storage buckets.
- Enable audit logging, RLS, and storage permissions before opening the platform to real users.
- Monitor auth, error logs, and backup jobs from the Administration Console.
