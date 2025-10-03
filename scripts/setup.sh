#!/bin/bash

# AgentState Development Setup Script

set -e

echo "🤖 AgentState Development Setup"
echo "================================"
echo ""

# Check Node.js version
echo "📦 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ required (current: $(node -v))"
    exit 1
fi
echo "✓ Node.js $(node -v)"

# Check pnpm
echo ""
echo "📦 Checking pnpm..."
if ! command -v pnpm &> /dev/null; then
    echo "Installing pnpm..."
    npm install -g pnpm
fi
echo "✓ pnpm $(pnpm -v)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
pnpm install

# Build all packages
echo ""
echo "🔨 Building packages..."
pnpm build

# Run tests
echo ""
echo "🧪 Running tests..."
pnpm test

# Link CLI
echo ""
echo "🔗 Linking CLI for global use..."
cd packages/cli
npm link
cd ../..

# Create test project
echo ""
echo "🧪 Setting up test environment..."
TEST_DIR="/tmp/agentstate-test"
rm -rf $TEST_DIR
mkdir -p $TEST_DIR
cd $TEST_DIR

# Test CLI
echo ""
echo "✅ Testing CLI installation..."
agentstate --version

echo ""
echo "================================"
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Export your API key:"
echo "     export ANTHROPIC_API_KEY=your-key-here"
echo ""
echo "  2. Initialize a test project:"
echo "     cd $TEST_DIR"
echo "     agentstate init"
echo ""
echo "  3. Generate your first agent:"
echo "     agentstate new 'Test agent description'"
echo ""
echo "  4. Validate it:"
echo "     agentstate lint"
echo ""
echo "Happy coding! 🎉"
