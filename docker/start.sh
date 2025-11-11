#!/bin/sh

HOST_PORT="${HOST_PORT:-80}"

echo "🚀 ToolSphere frontend is starting..."
echo "   Access it at http://localhost:${HOST_PORT}"
echo "   Backend proxy available at /api/* (container: api:5001)"
echo "   Press Ctrl+C to stop."

nginx -g "daemon off;"

