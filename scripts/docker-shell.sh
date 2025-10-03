#!/bin/bash

# AgentState Docker Shell
# Starts an interactive shell inside the container

set -e

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${BLUE}🐳 Starting AgentState Docker Shell${NC}"
echo ""

# Build image if needed
if ! docker image inspect agentstate:latest &> /dev/null; then
    echo "Building Docker image..."
    docker build -t agentstate:latest .
fi

# Get current user ID and group ID
USER_ID=$(id -u)
GROUP_ID=$(id -g)

# Start interactive shell
docker run --rm -it \
    -v "$(pwd):/workspace" \
    -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
    --user "${USER_ID}:${GROUP_ID}" \
    --entrypoint /bin/sh \
    agentstate:latest

echo -e "${GREEN}✓ Exited AgentState shell${NC}"
