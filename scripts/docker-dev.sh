#!/bin/bash

# AgentState Development Mode with Docker
# Hot reload for development

set -e

# Colors
BLUE='\033[0;34m'
GREEN='\033[0;32m'
NC='\033[0m'

echo -e "${BLUE}🚀 Starting AgentState Development Mode${NC}"
echo ""

# Start development container with docker-compose
docker-compose up agentstate-dev
