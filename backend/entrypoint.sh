#!/bin/sh
set -e

echo "Applying database schema..."
npx prisma db push

echo "Seeding database..."
npx prisma db seed || echo "Seed skipped (already seeded or error)"

echo "Starting server..."
node dist/server.js
