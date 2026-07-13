#!/bin/bash
set -e

echo "==> Starting backend on port 8000..."
cd backend
uvicorn server:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!

echo "==> Starting frontend on port 5000..."
cd ../frontend
PORT=5000 BROWSER=none yarn start &
FRONTEND_PID=$!

# Wait for either process to exit
wait $BACKEND_PID $FRONTEND_PID
