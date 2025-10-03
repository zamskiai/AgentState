# Docker Permissions Guide

Understanding and handling file permissions in Docker containers.

## The Problem

When Docker containers create files in mounted volumes, they need the correct permissions so that:
1. Files can be created without "Permission Denied" errors
2. Created files are owned by your host user (not root)
3. You can edit files on your host machine after creation

## Our Solution

AgentState uses the **`--user` flag** approach to match container user with host user.

### How It Works

```bash
# Helper script automatically detects your user/group ID
USER_ID=$(id -u)      # Your user ID (e.g., 1000)
GROUP_ID=$(id -g)     # Your group ID (e.g., 1000)

# Runs container as YOUR user, not root
docker run --user "${USER_ID}:${GROUP_ID}" agentstate:latest
```

### What This Means

 **Files created in container = owned by you on host**
 **No permission errors** when creating directories
 **No `sudo` needed** to edit generated files
 **Works on Linux, macOS, and WSL2**

## Usage Examples

### Using Helper Scripts (Automatic)

The helper scripts handle this automatically:

```bash
./scripts/docker-run.sh init
# Files created with your UID/GID automatically
```

### Using Docker Directly

If running docker commands directly, add `--user`:

```bash
docker run --rm \
  -v "$(pwd):/workspace" \
  --user "$(id -u):$(id -g)" \
  agentstate:latest init
```

### Using Docker Compose

Update `docker-compose.yml`:

```yaml
services:
  agentstate:
    user: "${UID:-1000}:${GID:-1000}"  # Uses env vars or defaults
    # ... rest of config
```

Then run:
```bash
UID=$(id -u) GID=$(id -g) docker-compose run agentstate init
```

## Troubleshooting

### Permission Denied Errors

**Error:**
```
EACCES: permission denied, mkdir '/workspace/agentstate'
```

**Solution:**
Use the helper scripts which automatically set `--user`:
```bash
./scripts/docker-run.sh init
```

Or add `--user` manually:
```bash
docker run --user "$(id -u):$(id -g)" ...
```

### Files Owned by Root

**Problem:**
Files created by container are owned by `root`.

**Solution:**
You forgot the `--user` flag. Either:
1. Use helper scripts (they include it automatically)
2. Add `--user "$(id -u):$(id -g)"` to docker run

**Fix existing files:**
```bash
sudo chown -R $(id -u):$(id -g) agentstate/
```

### Group Permissions

**Problem:**
Files have wrong group ownership.

**Solution:**
Make sure to set both user AND group:
```bash
--user "$(id -u):$(id -g)"
#       ^^^^^^^ user   ^^^^^^^ group
```

### Windows/WSL Issues

On Windows with WSL2, permissions work differently:

**WSL2:**
```bash
# Works the same as Linux
./scripts/docker-run.sh init
```

**Windows (PowerShell/CMD):**
```powershell
# Windows doesn't have id command, use defaults
docker run --user "1000:1000" agentstate:latest init
```

Or create a wrapper script:
```powershell
# docker-run.ps1
docker run --rm `
  -v "${PWD}:/workspace" `
  -e ANTHROPIC_API_KEY="$env:ANTHROPIC_API_KEY" `
  agentstate:latest $args
```

## Why Not Run as Root?

Running as root would work but creates problems:

 **Bad (root):**
```bash
docker run agentstate:latest init
# Files owned by root:root
# Need sudo to edit on host
# Security risk
```

 **Good (your user):**
```bash
docker run --user "$(id -u):$(id -g)" agentstate:latest init
# Files owned by you:you
# Can edit normally
# Secure
```

## Architecture Decision

We chose **runtime user mapping** over **build-time user creation** because:

1. **Flexible:** Works for any host user ID
2. **Simple:** No complex UID matching needed
3. **Portable:** Same image works for all users
4. **Standard:** Follows Docker best practices

### Alternative Approaches (Not Used)

#### Build-Time User
```dockerfile
# NOT USED: Hardcodes UID at build time
ARG USER_ID=1000
RUN useradd -u $USER_ID agentstate
```
 Requires rebuilding image for different users

#### Entrypoint Script
```bash
# NOT USED: Complex entrypoint to fix permissions
#!/bin/sh
chown -R $(id -u):$(id -g) /workspace
exec "$@"
```
 Slower, more complex, can have race conditions

#### Volume Permissions
```bash
# NOT USED: Fix permissions after creation
docker run ... && sudo chown -R $USER:$USER .
```
 Requires sudo, error-prone

## Best Practices

### 1. Always Use Helper Scripts

Easiest and safest:
```bash
./scripts/docker-run.sh init
./scripts/docker-shell.sh
```

### 2. Set UID/GID for Docker Compose

In `.env` file:
```bash
UID=1000
GID=1000
```

In `docker-compose.yml`:
```yaml
user: "${UID}:${GID}"
```

### 3. Check File Ownership

After creating files:
```bash
ls -la agentstate/
# Should show your username, not root
```

### 4. Document for Team

If sharing project with team:
```markdown
# Setup
1. Clone repo
2. Run: ./scripts/docker-run.sh init
   (No sudo needed!)
```

## CI/CD Considerations

### GitHub Actions

```yaml
- name: Initialize AgentState
  run: |
    docker run --rm \
      -v $PWD:/workspace \
      --user $(id -u):$(id -g) \
      agentstate:latest init
```

### GitLab CI

```yaml
agentstate:
  script:
    - docker run --user $(id -u):$(id -g) agentstate:latest init
```

### Jenkins

```groovy
sh 'docker run --user $(id -u):$(id -g) agentstate:latest init'
```

## Summary

| Method | Permissions | Recommendation |
|--------|-------------|----------------|
| Helper scripts |  Automatic | **Best** - Use this |
| `--user` flag |  Manual | Good for direct docker |
| Root (no flag) |  Root-owned | **Avoid** |
| Entrypoint fixes |  Complex | Not needed |

**Bottom line:** Use the helper scripts and permissions "just work"! 

## Learn More

- [Docker --user flag docs](https://docs.docker.com/engine/reference/run/#user)
- [Linux file permissions](https://www.linux.com/training-tutorials/understanding-linux-file-permissions/)
- [Our Docker Guide](docker.md)
