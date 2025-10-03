#!/bin/bash

# Fix Docker Permission Issues
# Run this if you get "permission denied" errors

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}🔧 AgentState Permission Fixer${NC}"
echo ""

# Check for .agentstate directory
if [ -d ".agentstate" ]; then
    OWNER=$(stat -c '%U' .agentstate 2>/dev/null || stat -f '%Su' .agentstate 2>/dev/null)

    if [ "$OWNER" = "root" ]; then
        echo -e "${YELLOW}Found .agentstate owned by root${NC}"
        echo "This likely happened from running Docker without the --user flag"
        echo ""
        echo "Fixing ownership..."

        # Try without sudo first
        if chown -R $(id -u):$(id -g) .agentstate 2>/dev/null; then
            echo -e "${GREEN}✓ Fixed without sudo${NC}"
        else
            # Need sudo
            echo "Need sudo to fix root-owned files..."
            sudo chown -R $(id -u):$(id -g) .agentstate
            echo -e "${GREEN}✓ Fixed with sudo${NC}"
        fi
    else
        echo -e "${GREEN}✓ .agentstate has correct ownership (${OWNER})${NC}"
    fi
else
    echo -e "${BLUE}ℹ No .agentstate directory found${NC}"
fi

# Check for agentstate directory
if [ -d "agentstate" ]; then
    # Check if any files are owned by root
    if find agentstate -user root 2>/dev/null | grep -q .; then
        echo -e "${YELLOW}Found files owned by root in agentstate/${NC}"
        echo "Fixing ownership..."

        if chown -R $(id -u):$(id -g) agentstate 2>/dev/null; then
            echo -e "${GREEN}✓ Fixed without sudo${NC}"
        else
            sudo chown -R $(id -u):$(id -g) agentstate
            echo -e "${GREEN}✓ Fixed with sudo${NC}"
        fi
    else
        echo -e "${GREEN}✓ agentstate/ has correct ownership${NC}"
    fi
fi

echo ""
echo -e "${GREEN}✅ All permissions fixed!${NC}"
echo ""
echo "To prevent this in the future:"
echo "  • Always use: ./scripts/docker-run.sh"
echo "  • Never use: docker run without --user flag"
echo ""
