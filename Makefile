# AgentState Makefile
# Convenient commands for Docker and local development

.PHONY: help build run shell dev clean test lint install publish

# Default target
.DEFAULT_GOAL := help

# Colors
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[1;33m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(BLUE)AgentState - Available Commands$(NC)"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-20s$(NC) %s\n", $$1, $$2}'

# Docker commands
build: ## Build Docker image
	@echo "$(BLUE)Building AgentState Docker image...$(NC)"
	docker build -t agentstate:latest .
	@echo "$(GREEN)✓ Build complete$(NC)"

run: ## Run agentstate command in Docker (usage: make run CMD="init")
	@./scripts/docker-run.sh $(CMD)

shell: ## Start interactive Docker shell
	@./scripts/docker-shell.sh

dev: ## Start development mode with hot reload
	@./scripts/docker-dev.sh

# Local development commands
install: ## Install dependencies locally
	@echo "$(BLUE)Installing dependencies...$(NC)"
	pnpm install
	@echo "$(GREEN)✓ Dependencies installed$(NC)"

build-local: ## Build all packages locally
	@echo "$(BLUE)Building packages...$(NC)"
	pnpm build
	@echo "$(GREEN)✓ Build complete$(NC)"

link: ## Link CLI for local use
	@echo "$(BLUE)Linking CLI...$(NC)"
	cd packages/cli && npm link
	@echo "$(GREEN)✓ CLI linked globally$(NC)"

test: ## Run tests
	@echo "$(BLUE)Running tests...$(NC)"
	pnpm test

lint: ## Lint and format code
	@echo "$(BLUE)Linting code...$(NC)"
	pnpm lint
	pnpm format

# Docker cleanup
clean: ## Remove Docker images and volumes
	@echo "$(YELLOW)Removing Docker artifacts...$(NC)"
	docker-compose down -v || true
	docker rmi agentstate:latest agentstate:dev || true
	docker volume rm agentstate-data || true
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

clean-all: clean ## Remove Docker artifacts and node_modules
	@echo "$(YELLOW)Removing all build artifacts...$(NC)"
	rm -rf node_modules packages/*/node_modules packages/*/dist
	@echo "$(GREEN)✓ Deep cleanup complete$(NC)"

# Publishing
publish: build-local test ## Publish to npm
	@echo "$(BLUE)Publishing to npm...$(NC)"
	pnpm publish -r
	@echo "$(GREEN)✓ Published$(NC)"

docker-publish: build ## Publish Docker image
	@echo "$(BLUE)Publishing Docker image...$(NC)"
	@read -p "Enter Docker Hub username: " username; \
	docker tag agentstate:latest $$username/agentstate:latest; \
	docker push $$username/agentstate:latest
	@echo "$(GREEN)✓ Published to Docker Hub$(NC)"

# Quick start
quickstart: build ## Quick start with Docker
	@echo "$(BLUE)AgentState Quick Start$(NC)"
	@echo ""
	@echo "1. Set your API key:"
	@echo "   $(GREEN)export ANTHROPIC_API_KEY=your-key$(NC)"
	@echo ""
	@echo "2. Initialize project:"
	@echo "   $(GREEN)make run CMD=init$(NC)"
	@echo ""
	@echo "3. Generate an agent:"
	@echo "   $(GREEN)make run CMD='new \"Payment processor\"'$(NC)"
	@echo ""
	@echo "4. Validate agents:"
	@echo "   $(GREEN)make run CMD=lint$(NC)"

# Setup for contributors
setup: install build-local link ## Complete local development setup
	@echo "$(GREEN)✓ Development environment ready!$(NC)"
	@echo ""
	@echo "Next steps:"
	@echo "  1. Set API key: export ANTHROPIC_API_KEY=your-key"
	@echo "  2. Run: agentstate init"
	@echo "  3. Run: agentstate new 'Your agent description'"
