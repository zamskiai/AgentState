#!/bin/bash

# AgentState Docker Runner Script
# Makes it easy to run agentstate commands in Docker

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}✗ Docker is not installed${NC}"
    echo "Please install Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if ANTHROPIC_API_KEY is set
if [ -z "$ANTHROPIC_API_KEY" ]; then
    echo -e "${YELLOW}⚠ Warning: ANTHROPIC_API_KEY not set${NC}"
    echo "Set it with: export ANTHROPIC_API_KEY=your-key-here"
    echo ""
fi

# Build image if it doesn't exist
if ! docker image inspect agentstate:latest &> /dev/null; then
    echo -e "${BLUE}Building AgentState Docker image...${NC}"
    docker build -t agentstate:latest .
fi

# Detect if running in interactive terminal
if [ -t 0 ]; then
    INTERACTIVE="-it"
else
    INTERACTIVE=""
fi

# Get current user ID and group ID to avoid permission issues
USER_ID=$(id -u)
GROUP_ID=$(id -g)

# Run agentstate with all arguments passed through
# Note: We mount .agentstate as a local directory instead of named volume
# to avoid permission issues
docker run --rm $INTERACTIVE \
    -v "$(pwd):/workspace" \
    -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
    --user "${USER_ID}:${GROUP_ID}" \
    agentstate:latest "$@"
