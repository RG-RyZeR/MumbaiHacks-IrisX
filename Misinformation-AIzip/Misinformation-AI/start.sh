#!/bin/bash

# Start backend server in background
cd server && npm run dev &

# Wait for backend to be ready
sleep 3

# Start frontend dev server
cd client && npm run dev
