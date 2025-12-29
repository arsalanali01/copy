#!/usr/bin/env bash
set -e

echo "======================================="
echo "   Kefiat – Setup & Dev Server Start   "
echo "======================================="

# Always run from the directory of this script
cd "$(dirname "$0")"

echo ""
echo "📁 Ensuring .env files exist..."

# Create .env in root, backend, and frontend if missing, using .env.example
if [ -f ".env.example" ]; then
  if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✅ Created ./.env from .env.example"
  else
    echo "ℹ️ Root .env already exists – leaving it as-is."
  fi

  if [ -d "backend" ]; then
    if [ ! -f "backend/.env" ]; then
      cp .env.example backend/.env
      echo "✅ Created backend/.env from .env.example"
    else
      echo "ℹ️ backend/.env already exists – leaving it as-is."
    fi
  fi

  if [ -d "frontend" ]; then
    if [ ! -f "frontend/.env" ]; then
      cp .env.example frontend/.env
      echo "✅ Created frontend/.env from .env.example"
    else
      echo "ℹ️ frontend/.env already exists – leaving it as-is."
    fi
  fi
else
  echo "⚠️ .env.example not found in project root. Skipping env file creation."
fi

echo ""
echo "📦 Installing npm dependencies (workspaces)..."
npm install

echo ""
echo "🐘 Starting PostgreSQL via Docker..."
docker-compose up -d db

echo ""
echo "🗄  Running Prisma migrations + seeding..."
if [ -d "backend" ]; then
  cd backend
  # If this fails because the migration already exists, it will just error & stop.
  # You can delete the name or adjust as needed later.
  npx prisma migrate dev --name init
  npx ts-node prisma/seed.ts
  cd ..
else
  echo "⚠️ backend/ folder not found. Skipping migrations + seeding."
fi

echo ""
echo "🚀 Starting dev servers (backend + frontend via workspaces)..."
echo "   - This will run: npm run dev"
echo "   - Frontend: http://localhost:5173"
echo "   - Backend:  http://localhost:4000"
echo ""

npm run dev
