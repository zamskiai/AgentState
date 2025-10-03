# Docker Usage Guide

Run AgentState without installing Node.js or any dependencies locally!

## Quick Start

### 1. Build the Docker Image

```bash
docker build -t agentstate:latest .
```

### 2. Set Your API Key

```bash
export ANTHROPIC_API_KEY=your-key-here
```

### 3. Run Commands

Using the helper script (recommended):

```bash
./scripts/docker-run.sh init
./scripts/docker-run.sh new "Payment processor with Stripe"
./scripts/docker-run.sh lint
```

Or directly with docker:

```bash
docker run --rm -it \
  -v "$(pwd):/workspace" \
  -v agentstate-data:/workspace/.agentstate \
  -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
  agentstate:latest init
```

## Installation Methods

### Method 1: Helper Scripts (Easiest)

We provide convenient shell scripts:

```bash
# Run any agentstate command
./scripts/docker-run.sh <command> [args]

# Examples
./scripts/docker-run.sh init
./scripts/docker-run.sh new "Email service"
./scripts/docker-run.sh lint agents/
./scripts/docker-run.sh export agents/payment.md --format=claude

# Interactive shell
./scripts/docker-shell.sh
```

### Method 2: Shell Alias (Most Convenient)

Add to your `~/.bashrc` or `~/.zshrc`:

```bash
alias agentstate='docker run --rm -it \
  -v "$(pwd):/workspace" \
  -v agentstate-data:/workspace/.agentstate \
  -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
  agentstate:latest'
```

Then use like the native CLI:

```bash
agentstate init
agentstate new "Payment processor"
agentstate lint
```

### Method 3: Docker Compose (Development)

For development with hot reload:

```bash
# Start development mode
docker-compose up agentstate-dev

# Or use the script
./scripts/docker-dev.sh

# Interactive shell
docker-compose run --rm agentstate /bin/sh
```

## Docker Image Details

### Multi-Stage Build

The Dockerfile uses multi-stage builds for optimal size:

- **Builder stage**: Compiles TypeScript with all dev dependencies
- **Runtime stage**: Minimal Alpine Linux with only production dependencies

### Image Size

- Builder: ~400MB (with dev dependencies)
- Runtime: ~150MB (production only)

### Security

- Runs as non-root user (`agentstate:agentstate`)
- Minimal Alpine Linux base
- Only production dependencies included

## Volume Mounts

### 1. Workspace Volume

```bash
-v "$(pwd):/workspace"
```

Mounts your current directory as the workspace where AgentState operates.

### 2. Data Volume

```bash
-v agentstate-data:/workspace/.agentstate
```

Persistent volume for:
- Configuration files
- Embeddings database
- Cache

## Environment Variables

### Required

```bash
ANTHROPIC_API_KEY=your-api-key
```

Pass via:
- `-e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}"` (from host env)
- `--env-file .env` (from file)

### Optional

```bash
NODE_ENV=production
LOG_LEVEL=info
```

## Common Workflows

### Initialize a Project

```bash
# Using helper script
./scripts/docker-run.sh init

# Or with alias
agentstate init

# Interactive prompt will ask for:
# - Project name
# - Description
# - Token budget
# - Optimization strategy
```

### Generate an Agent

```bash
./scripts/docker-run.sh new "Payment processor with Stripe integration" \
  --status=production \
  --token-budget=5000
```

### Validate Agents

```bash
# All agents
./scripts/docker-run.sh lint

# Specific agent
./scripts/docker-run.sh lint agentstate/agents/payment.md
```

### Export to Other Formats

```bash
./scripts/docker-run.sh export agentstate/agents/payment.md \
  --format=claude \
  --output=CLAUDE.md
```

### Interactive Shell

For multiple commands:

```bash
./scripts/docker-shell.sh

# Inside container
agentstate init
agentstate new "Email service"
agentstate lint
exit
```

## Development Mode

### Hot Reload

```bash
docker-compose up agentstate-dev
```

Changes to source files automatically trigger rebuild.

### Running Tests

```bash
docker-compose run --rm agentstate-dev pnpm test
```

### Building Packages

```bash
docker-compose run --rm agentstate-dev pnpm build
```

## Docker Compose Services

### `agentstate`

Production-ready CLI service:

```bash
docker-compose run --rm agentstate init
docker-compose run --rm agentstate new "My agent"
```

### `agentstate-dev`

Development service with source code mounted:

```bash
docker-compose up agentstate-dev  # Watch mode
docker-compose run --rm agentstate-dev pnpm test
```

## Troubleshooting

### "Permission denied" errors

Ensure the data volume has correct permissions:

```bash
docker volume rm agentstate-data
docker-compose down -v
docker-compose up
```

### API key not found

Check environment variable is set:

```bash
echo $ANTHROPIC_API_KEY
```

If empty, export it:

```bash
export ANTHROPIC_API_KEY=your-key
```

Or use `.env` file:

```bash
# .env
ANTHROPIC_API_KEY=your-key
```

```bash
docker run --rm -it \
  -v "$(pwd):/workspace" \
  --env-file .env \
  agentstate:latest init
```

### Image not found

Build the image first:

```bash
docker build -t agentstate:latest .
```

Or pull from registry (when published):

```bash
docker pull agentstate/cli:latest
docker tag agentstate/cli:latest agentstate:latest
```

### Can't access files

Ensure volume mounts are correct:

```bash
# Mount current directory
-v "$(pwd):/workspace"

# On Windows (PowerShell)
-v "${PWD}:/workspace"

# On Windows (CMD)
-v "%cd%:/workspace"
```

### Container exits immediately

Check if command is valid:

```bash
docker run --rm -it agentstate:latest --help
```

Add `-it` flags for interactive mode:

```bash
docker run --rm -it agentstate:latest
```

## CI/CD Integration

### GitHub Actions

```yaml
name: AgentState Validation

on: [push, pull_request]

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Build AgentState
        run: docker build -t agentstate:latest .

      - name: Validate Agents
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: |
          docker run --rm \
            -v "$(pwd):/workspace" \
            -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
            agentstate:latest lint
```

### GitLab CI

```yaml
validate-agents:
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker build -t agentstate:latest .
    - docker run --rm
        -v "$(pwd):/workspace"
        -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}"
        agentstate:latest lint
```

## Advanced Usage

### Custom Entrypoint

Run arbitrary commands:

```bash
docker run --rm -it \
  -v "$(pwd):/workspace" \
  --entrypoint /bin/sh \
  agentstate:latest
```

### Multiple API Keys

For different projects:

```bash
# Project 1
docker run --rm -it \
  -v "$(pwd)/project1:/workspace" \
  -e ANTHROPIC_API_KEY="${API_KEY_1}" \
  agentstate:latest lint

# Project 2
docker run --rm -it \
  -v "$(pwd)/project2:/workspace" \
  -e ANTHROPIC_API_KEY="${API_KEY_2}" \
  agentstate:latest lint
```

### Resource Limits

Limit CPU and memory:

```bash
docker run --rm -it \
  --cpus=2 \
  --memory=1g \
  -v "$(pwd):/workspace" \
  agentstate:latest lint
```

## Cleanup

### Remove Images

```bash
docker rmi agentstate:latest
docker rmi agentstate:dev
```

### Remove Volumes

```bash
docker volume rm agentstate-data
```

### Clean All

```bash
docker-compose down -v
docker rmi $(docker images -q agentstate)
```

## Publishing to Registry

### Docker Hub

```bash
# Tag
docker tag agentstate:latest username/agentstate:latest
docker tag agentstate:latest username/agentstate:0.1.0

# Push
docker push username/agentstate:latest
docker push username/agentstate:0.1.0
```

### GitHub Container Registry

```bash
# Tag
docker tag agentstate:latest ghcr.io/username/agentstate:latest

# Login
echo $GITHUB_TOKEN | docker login ghcr.io -u username --password-stdin

# Push
docker push ghcr.io/username/agentstate:latest
```

## Best Practices

1. **Always use volumes**: Persist data and configuration
2. **Set API key**: Required for generation features
3. **Use helper scripts**: Simpler than raw docker commands
4. **Version your images**: Tag with semantic versions
5. **Limit resources**: Prevent runaway containers
6. **Clean up regularly**: Remove unused images and volumes

## Resources

- [Dockerfile](../Dockerfile)
- [docker-compose.yml](../docker-compose.yml)
- [Helper Scripts](../scripts/)
