# Docker Features Summary

Complete overview of all Docker features and files in AgentState.

## Docker Files

### Core Files

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build for optimized production image |
| `docker-compose.yml` | Services for production and development |
| `.dockerignore` | Optimize build context by excluding unnecessary files |
| `.env.example` | Template for environment variables |

### Scripts

| Script | Purpose |
|--------|---------|
| `scripts/docker-run.sh` | Run agentstate commands in Docker |
| `scripts/docker-shell.sh` | Start interactive shell in container |
| `scripts/docker-dev.sh` | Development mode with hot reload |
| `docs/docker-alias.sh` | Install shell aliases for convenience |

### Documentation

| File | Purpose |
|------|---------|
| `DOCKER-QUICKSTART.md` | Get started in 2 minutes |
| `docs/docker.md` | Complete Docker usage guide |
| `Makefile` | Convenient make commands |

## Docker Features

### 1. Multi-Stage Build

```dockerfile
# Stage 1: Builder
FROM node:18-alpine AS builder
# ... build everything

# Stage 2: Runtime
FROM node:18-alpine AS runtime
# ... only production code
```

**Benefits:**
- Small final image (~150MB vs ~400MB)
- No dev dependencies in production
- Faster deployment
- Better security

### 2. Non-Root User

```dockerfile
RUN addgroup -g 1001 -S agentstate && \
    adduser -S agentstate -u 1001
USER agentstate
```

**Benefits:**
- Enhanced security
- Follows best practices
- Prevents privilege escalation

### 3. Volume Mounts

```yaml
volumes:
  - ./:/workspace              # Your project files
  - agentstate-data:/workspace/.agentstate  # Persistent data
```

**Benefits:**
- Access local files
- Persist embeddings database
- Maintain configuration

### 4. Environment Variables

```bash
-e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}"
```

**Benefits:**
- Secure API key handling
- No hardcoded secrets
- Easy configuration

## Usage Methods

### Method 1: Direct Docker

```bash
docker run --rm -it \
  -v "$(pwd):/workspace" \
  -v agentstate-data:/workspace/.agentstate \
  -e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}" \
  agentstate:latest init
```

**Pros:** Full control, works everywhere
**Cons:** Verbose, hard to remember

### Method 2: Helper Scripts

```bash
./scripts/docker-run.sh init
./scripts/docker-shell.sh
./scripts/docker-dev.sh
```

**Pros:** Simple, easier to use
**Cons:** Need to prefix with `./scripts/`

### Method 3: Shell Aliases

```bash
# After running: ./docs/docker-alias.sh
agentstate init
agentstate new "My agent"
agentstate lint
```

**Pros:** Native CLI feel, most convenient
**Cons:** One-time setup required

### Method 4: Make Commands

```bash
make build
make run CMD=init
make shell
make dev
```

**Pros:** Discoverable (`make help`), concise
**Cons:** Requires Make installed

### Method 5: Docker Compose

```bash
docker-compose run --rm agentstate init
docker-compose up agentstate-dev  # Dev mode
```

**Pros:** Service-based, good for development
**Cons:** More complex setup

## Comparison Table

| Method | Ease of Use | Setup Required | Best For |
|--------|-------------|----------------|----------|
| Direct Docker | ** | None | CI/CD, scripts |
| Helper Scripts | *** | Clone repo | Quick testing |
| Shell Aliases | ***** | Run installer | Daily use |
| Make | **** | Install Make | Development |
| Docker Compose | *** | None | Team projects |

## Development Features

### Hot Reload

```bash
docker-compose up agentstate-dev
# or
make dev
```

Changes to source files trigger automatic rebuild.

### Interactive Debugging

```bash
./scripts/docker-shell.sh
# or
make shell

# Inside container
agentstate --help
node --version
ls -la
```

### Running Tests

```bash
docker-compose run --rm agentstate-dev pnpm test
# or
make test
```

### Volume Mounting for Development

```yaml
volumes:
  - ./packages:/app/packages  # Source code
  - /app/node_modules         # Preserve node_modules
```

## Security Features

### 1. Minimal Base Image

```dockerfile
FROM node:18-alpine
```

- Smallest possible image
- Fewer vulnerabilities
- Alpine Linux security updates

### 2. Security Scanning

```bash
# Scan image for vulnerabilities
docker scan agentstate:latest
```

### 3. No Secrets in Image

```dockerfile
# API keys only via environment
-e ANTHROPIC_API_KEY="${ANTHROPIC_API_KEY}"
```

Never baked into image layers.

### 4. Read-Only Filesystem (Optional)

```bash
docker run --read-only \
  --tmpfs /tmp \
  agentstate:latest lint
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Validate Agents
  run: |
    docker build -t agentstate:latest .
    docker run --rm \
      -v "$(pwd):/workspace" \
      -e ANTHROPIC_API_KEY="${{ secrets.ANTHROPIC_API_KEY }}" \
      agentstate:latest lint
```

### GitLab CI

```yaml
validate:
  script:
    - docker build -t agentstate:latest .
    - docker run --rm -v "$(pwd):/workspace" agentstate:latest lint
```

### Jenkins

```groovy
pipeline {
  agent any
  stages {
    stage('Validate') {
      steps {
        sh 'docker build -t agentstate:latest .'
        sh 'docker run --rm -v $(pwd):/workspace agentstate:latest lint'
      }
    }
  }
}
```

## Image Distribution

### Docker Hub

```bash
# Build
docker build -t username/agentstate:latest .
docker build -t username/agentstate:0.1.0 .

# Push
docker push username/agentstate:latest
docker push username/agentstate:0.1.0

# Use
docker pull username/agentstate:latest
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

### Private Registry

```bash
# Tag for private registry
docker tag agentstate:latest registry.company.com/agentstate:latest

# Push
docker push registry.company.com/agentstate:latest
```

## Cleanup Commands

### Remove Images

```bash
docker rmi agentstate:latest
docker rmi agentstate:dev
```

### Remove Volumes

```bash
docker volume rm agentstate-data
```

### Complete Cleanup

```bash
make clean        # Images + volumes
make clean-all    # Images + volumes + node_modules
```

### Prune Everything

```bash
docker system prune -a --volumes
```

 **Warning:** Removes all unused Docker resources!

## Performance Optimization

### 1. Layer Caching

```dockerfile
# Copy package.json first (changes less often)
COPY package.json ./
RUN pnpm install

# Copy source code last (changes often)
COPY src ./src
```

### 2. Multi-Stage Build

Only production dependencies in final image.

### 3. .dockerignore

Exclude unnecessary files from build context:
- node_modules
- .git
- docs
- tests

### 4. Slim Base Image

Alpine Linux is ~5MB vs ~900MB for full Ubuntu.

## Debugging Tips

### View Logs

```bash
docker logs agentstate-cli
```

### Inspect Image

```bash
docker inspect agentstate:latest
docker history agentstate:latest
```

### Shell into Running Container

```bash
docker exec -it agentstate-cli /bin/sh
```

### Check Environment Variables

```bash
docker run --rm agentstate:latest env
```

## Best Practices

1. **Always use volumes** for persistent data
2. **Use .dockerignore** to reduce build context
3. **Multi-stage builds** for smaller images
4. **Non-root user** for security
5. **Environment variables** for configuration
6. **Version your images** (semantic versioning)
7. **Scan for vulnerabilities** regularly
8. **Document everything** in docker-compose.yml

## Resources

- [Dockerfile](../Dockerfile)
- [docker-compose.yml](../docker-compose.yml)
- [Quick Start](../DOCKER-QUICKSTART.md)
- [Full Guide](docker.md)
- [Makefile](../Makefile)

## Getting Help

| Issue | Solution |
|-------|----------|
| Image won't build | Check Docker daemon is running |
| Permission denied | Add user to docker group |
| API key not found | Export ANTHROPIC_API_KEY |
| Files not mounted | Check volume paths |
| Slow builds | Use BuildKit: `DOCKER_BUILDKIT=1 docker build` |

---

**The Docker setup makes AgentState accessible to everyone, regardless of their local environment! **
