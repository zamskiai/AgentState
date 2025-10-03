# AgentState

ESLint + Prettier for AI agents. Keep your AI configurations consistent, version-controlled, and token-efficient.

AgentState is a local-first CLI tool for managing AI agent configurations. Think of it as infrastructure-as-code for your AI agents - declarative, reviewable, and optimized.

## Why AgentState?

- **Consistency**: Standardized format across all agents
- **Version Control**: Track changes with git, review in PRs
- **Validation**: Schema validation, token counting, secret detection
- **Optimization**: Automatic token budget optimization
- **Reusability**: Context from similar agents when creating new ones
- **Analytics**: Token usage, drift detection, pattern analysis

## Quick Start

Get started in 3 commands with Docker (no Node.js required):

```bash
git clone https://github.com/zamskiai/AgentState.git && cd AgentState
docker build -t agentstate:latest .
./scripts/docker-run.sh init
```

Then set your API key and start generating agents:

```bash
export ANTHROPIC_API_KEY=your-key-here
./scripts/docker-run.sh new "Payment processor with Stripe integration"
./scripts/docker-run.sh lint
```

Helper scripts automatically handle file permissions so created files are owned by you, not root.

See the [Docker Usage Guide](docs/docker.md) for complete documentation.

### Alternative Installation Methods

#### NPM (When Published)

```bash
npm install -g @agentstate/cli
export ANTHROPIC_API_KEY=your-key-here
agentstate init
```

#### Local Development

```bash
# Clone the repo
git clone https://github.com/zamskiai/AgentState.git
cd AgentState

# Install dependencies
pnpm install

# Build all packages
pnpm build

# Link CLI locally
cd packages/cli
npm link

# Now you can use agentstate globally
agentstate --help
```

## AgentState.md Format

AgentState uses a markdown file with YAML frontmatter:

```markdown
---
agent:
  name: payment-processor
  description: Handles payment processing with retry logic
  version: 1.0.0
  status: production

always_include:
  - Use exponential backoff for retries
  - Log all attempts with correlation_id

performance:
  token_budget: 4000
  success_rate: 0.98
---

# Purpose
What this agent does and why

# User Stories
- As a user, I want to...

# Architecture
Technical design and flow

# Guardrails
- NEVER retry more than 3 times
- ALWAYS validate input
```

See [examples/payment-processor.md](examples/payment-processor.md) for a complete example.

## Commands

### `agentstate init`
Initialize a new project with configuration and directory structure.

### `agentstate new <prompt>`
Generate a new AgentState.md file from a natural language prompt.

**Options:**
- `--status <status>`: Set status (prototype|pilot|production)
- `--token-budget <budget>`: Set token budget
- `--output <path>`: Custom output path

**Example:**
```bash
agentstate new "Email notification service with templates" \
  --status=pilot \
  --token-budget=3000
```

### `agentstate lint [path]`
Validate AgentState files for:
- Schema compliance
- Token budget
- Secret detection
- Best practices

**Example:**
```bash
agentstate lint                    # Validate all agents
agentstate lint agents/payment.md  # Validate specific file
```

### `agentstate export <file>`
Export AgentState to other formats.

**Options:**
- `--format <format>`: claude|openai|plain
- `--output <path>`: Output file path

**Example:**
```bash
agentstate export agents/payment.md --format=claude --output=CLAUDE.md
```

## Configuration

AgentState creates a configuration file at `.agentstate/config.yaml` when you run `init`. You can edit this file to customize how agents are generated.

### Basic Configuration

```yaml
version: 1
project:
  name: my-project
  description: My AI agent project

always_include:
  - Use dependency injection
  - Include correlation_id in logs

providers:
  llm:
    type: anthropic
    model: claude-3-5-sonnet-20241022
    api_key_env: ANTHROPIC_API_KEY

optimization:
  default_token_budget: 4000
  strategy: balanced  # balanced | aggressive | conservative

storage:
  agent_dir: ./agentstate/agents
  template_dir: ./agentstate/templates
```

### Customizing Agent Generation

You can customize how the AI generates agents by adding a `generation` section:

```yaml
generation:
  # Custom system prompt for the LLM
  system_prompt: |
    You are a senior engineer creating production-ready agent specifications.
    Focus on security, reliability, and maintainability.

  # Additional instructions added to every generation
  custom_instructions: |
    - Include example code snippets
    - Add performance considerations
    - Specify monitoring requirements

  # Customize which sections appear in generated agents
  default_sections:
    - Purpose
    - User Stories
    - Architecture
    - Security Considerations
    - Guardrails
    - Monitoring
    - Implementation Notes
    - Testing Strategy
```

**What you can customize:**

- **system_prompt**: Change the AI's role and behavior when generating agents
- **custom_instructions**: Add requirements that apply to every agent you generate
- **default_sections**: Control which markdown sections appear and in what order
- **always_include**: Rules or context that appear in every agent's frontmatter

### Example Configurations

**Enterprise Security Focus:**
```yaml
generation:
  system_prompt: |
    Create enterprise-grade agent specs with security as top priority.
    All agents must comply with SOC 2 and GDPR requirements.

  custom_instructions: |
    - Include threat modeling
    - Specify data retention policies
    - Add audit logging requirements

  default_sections:
    - Purpose
    - Security & Compliance
    - Architecture
    - Data Handling
    - Guardrails
    - Audit & Logging
```

**Startup MVP Focus:**
```yaml
generation:
  system_prompt: |
    Create lean, MVP-focused agent specifications.
    Prioritize speed of implementation and iteration.

  custom_instructions: |
    - Keep implementations simple
    - Focus on core functionality only
    - Document what NOT to build

  default_sections:
    - MVP Purpose
    - Core User Stories
    - Simple Architecture
    - Essential Guardrails
```

See the [Configuration Guide](docs/configuration.md) for complete documentation and more examples.

## Best Practices

Most people write basic agent specs that work in the happy path but fail in production. Check out our [Best Practices Guide](docs/best-practices.md) to learn what experienced AI engineers include:

**What Most People Miss:**

- Explicit output format specifications (not just "return JSON")
- Unhappy path handling (timeouts, retries, partial failures, rate limits)
- Failure mode instructions (what to do when things go wrong)
- Edge case handling (empty input, duplicates, malformed data, data quality issues)
- Security guardrails (input validation, data redaction, error message security)
- Observability requirements (logging, metrics, correlation IDs)
- Resource management (connection pooling, memory limits, file streaming)
- Confidence levels and uncertainty handling
- Circuit breakers and graceful degradation

**Real-World Scenarios Covered:**

- The Infinite Retry Loop (retry without limits)
- The Silent Data Loss (partial writes that fail silently)
- The Cascading Timeout (nested timeouts that stack)
- The Resource Leak (connections not closed on error paths)
- The Poison Message (malformed input crashes system repeatedly)
- The Memory Bomb (loading huge files into memory)
- The Stale Cache Trap (serving outdated data)
- The Race Condition (concurrent requests causing duplicates)
- The Security Leak (error messages exposing internals)
- The Dependency Avalanche (one slow service brings down everything)

Example of a production-ready instruction:

```yaml
always_include:
  - "Return JSON with exact structure: {status, data, metadata}"
  - "When confidence < 0.7: include explanation and suggest human review"
  - "NEVER log sensitive fields: passwords, tokens, SSNs"
  - "Timeout after 30 seconds, return partial results with warning"
  - "Retry on 5xx errors only, max 3 attempts with exponential backoff"
  - "When rate limited: return 429 with Retry-After header"
  - "If dependency fails: use cached data with staleness indicator"
```

See [examples/production-ready-agent.md](examples/production-ready-agent.md) for a complete production-ready specification.

## Project Structure

```
agentstate/
├── packages/
│   ├── @agentstate/schema     # JSON Schema definitions
│   ├── @agentstate/core       # Core business logic (reusable)
│   └── @agentstate/cli        # CLI application
├── examples/                  # Example AgentState.md files
├── templates/                 # Starter templates
└── docs/                      # Documentation
```

## Architecture

AgentState is designed with a clear separation between:
- **@agentstate/core**: Platform-agnostic business logic
- **@agentstate/cli**: CLI-specific implementation (filesystem, SQLite)
- **@agentstate/schema**: Shared schema definitions

This architecture enables future web/cloud versions to reuse the core package.

## Development

### Using Make (Recommended)

```bash
make help           # Show all commands
make setup          # Complete local setup
make build          # Build Docker image
make run CMD=init   # Run command in Docker
make shell          # Interactive Docker shell
make dev            # Development mode with hot reload
make test           # Run tests
```

### Using Docker Compose

```bash
# Development with hot reload
docker-compose up agentstate-dev

# Run tests
docker-compose run --rm agentstate-dev pnpm test

# Interactive shell
docker-compose run --rm agentstate /bin/sh
```

### Local Development (Without Docker)

```bash
# Install dependencies
pnpm install

# Build all packages
pnpm build

# Link CLI globally
cd packages/cli && npm link

# Watch mode for development
pnpm dev

# Run tests
pnpm test

# Lint and format
pnpm lint
pnpm format
```

## Roadmap

### Phase 1: Core (Current)
- [x] Monorepo setup
- [x] Schema validation
- [x] Generator with context
- [x] Token optimization
- [x] CLI commands: init, new, lint, export

### Phase 2: Analysis
- [ ] Token usage analytics
- [ ] Drift detection (spec vs reality)
- [ ] Pattern extraction
- [ ] Similarity search improvements

### Phase 3: Advanced
- [ ] Dependency visualization
- [ ] Performance benchmarking
- [ ] Git hooks integration
- [ ] Team collaboration features

### Phase 4: Ecosystem
- [ ] Web interface
- [ ] Cloud sync
- [ ] Agent marketplace
- [ ] IDE extensions

## Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](LICENSE) for details.

## Support

- [Documentation](docs/)
- [Issue Tracker](https://github.com/zamskiai/AgentState/issues)
- [Discussions](https://github.com/zamskiai/AgentState/discussions)

---

Built for better AI agent development.
