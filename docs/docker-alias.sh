#!/bin/bash

# AgentState Docker Alias Installation
# Add convenient aliases to your shell

set -e

# Detect shell
SHELL_CONFIG=""
if [ -n "$ZSH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.zshrc"
elif [ -n "$BASH_VERSION" ]; then
    SHELL_CONFIG="$HOME/.bashrc"
else
    # Fallback: detect from SHELL env var
    case "$SHELL" in
        */zsh)
            SHELL_CONFIG="$HOME/.zshrc"
            ;;
        */bash)
            SHELL_CONFIG="$HOME/.bashrc"
            ;;
        *)
            echo "Could not detect shell. Please add aliases manually to your shell config."
            echo ""
            echo "Add these lines:"
            cat << 'EOF'
alias agentstate="docker run --rm -it -v \"$(pwd):/workspace\" -e ANTHROPIC_API_KEY=\"${ANTHROPIC_API_KEY}\" --user \"$(id -u):$(id -g)\" agentstate:latest"
alias agentstate-shell="docker run --rm -it -v \"$(pwd):/workspace\" -e ANTHROPIC_API_KEY=\"${ANTHROPIC_API_KEY}\" --user \"$(id -u):$(id -g)\" --entrypoint /bin/sh agentstate:latest"
alias agentstate-build="docker build -t agentstate:latest ."
EOF
            exit 1
            ;;
    esac
fi

echo "Installing AgentState Docker aliases to $SHELL_CONFIG"

# Create alias content
ALIAS_CONTENT='
# AgentState Docker Aliases
alias agentstate="docker run --rm -it -v \"\$(pwd):/workspace\" -v agentstate-data:/workspace/.agentstate -e ANTHROPIC_API_KEY=\"\${ANTHROPIC_API_KEY}\" agentstate:latest"
alias agentstate-shell="docker run --rm -it -v \"\$(pwd):/workspace\" -v agentstate-data:/workspace/.agentstate -e ANTHROPIC_API_KEY=\"\${ANTHROPIC_API_KEY}\" --entrypoint /bin/sh agentstate:latest"
alias agentstate-build="docker build -t agentstate:latest ."
'

# Check if aliases already exist
if grep -q "# AgentState Docker Aliases" "$SHELL_CONFIG"; then
    echo "Aliases already installed!"
else
    echo "$ALIAS_CONTENT" >> "$SHELL_CONFIG"
    echo "✓ Aliases installed successfully!"
fi

echo ""
echo "Reload your shell to use the aliases:"
echo "  source $SHELL_CONFIG"
echo ""
echo "Usage:"
echo "  agentstate init"
echo "  agentstate new 'Payment processor'"
echo "  agentstate lint"
echo "  agentstate-shell  # Interactive shell"
echo ""
