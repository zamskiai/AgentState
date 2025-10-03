# Configuration Guide

AgentState uses a configuration file at `.agentstate/config.yaml` to customize behavior.

## Configuration File Location

The config file is created automatically when you run `agentstate init`. It's located at:

```
.agentstate/config.yaml
```

## Full Configuration Example

```yaml
version: 1

project:
  name: my-ai-agents
  description: Collection of production AI agents

# Rules to always include in every agent
always_include:
  - "Always validate user inputs"
  - "Log all errors with context"
  - "Return structured responses"

# Customize agent generation
generation:
  # Custom system prompt for the LLM
  system_prompt: |
    You are an expert at creating production-ready AI agent specifications.
    Focus on security, reliability, and maintainability.
    Use clear, technical language appropriate for senior engineers.

  # Additional instructions for every generation
  custom_instructions: |
    - Include security considerations in every section
    - Specify monitoring and observability requirements
    - Add example usage where appropriate
    - Consider edge cases and error scenarios

  # Default sections to include (in order)
  default_sections:
    - Purpose
    - User Stories
    - Architecture
    - Security Considerations
    - Guardrails
    - Monitoring & Observability
    - Implementation Notes
    - Testing Strategy

# LLM provider configuration
providers:
  llm:
    type: anthropic
    model: claude-3-5-sonnet-20241022
    api_key_env: ANTHROPIC_API_KEY

# Optimization settings
optimization:
  default_token_budget: 4000
  strategy: balanced  # balanced | aggressive | conservative

# Storage paths
storage:
  agent_dir: ./agentstate/agents
  template_dir: ./agentstate/templates
```

## Configuration Options

### Project Settings

```yaml
project:
  name: my-project          # Project name
  description: AI agents    # Optional description
```

### Always Include

Add rules or context that should be included in every generated agent:

```yaml
always_include:
  - "Use TypeScript for all implementations"
  - "Follow company security guidelines"
  - "Include input validation"
```

### Generation Customization

#### Custom System Prompt

Override the default system prompt sent to the LLM:

```yaml
generation:
  system_prompt: |
    You are an AI agent architect specializing in production systems.
    Create agents that are secure, scalable, and maintainable.
```

#### Custom Instructions

Add requirements to every generation without changing the system prompt:

```yaml
generation:
  custom_instructions: |
    - Include performance benchmarks
    - Specify resource requirements
    - Add rollback procedures
```

#### Default Sections

Customize which sections appear in generated agents:

```yaml
generation:
  default_sections:
    - Overview
    - Requirements
    - Technical Design
    - API Specification
    - Error Handling
    - Deployment
```

### Provider Settings

Configure the LLM provider:

```yaml
providers:
  llm:
    type: anthropic              # anthropic | openai
    model: claude-3-5-sonnet-20241022
    api_key_env: ANTHROPIC_API_KEY
```

### Optimization

Control token usage and optimization strategy:

```yaml
optimization:
  default_token_budget: 4000    # Max tokens per agent
  strategy: balanced             # balanced | aggressive | conservative
```

Strategies:
- **balanced**: Moderate compression, preserves most detail
- **aggressive**: Maximum compression, may lose some detail
- **conservative**: Minimal compression, preserves all detail

### Storage Paths

Customize where agents and templates are stored:

```yaml
storage:
  agent_dir: ./agents           # Where generated agents go
  template_dir: ./templates     # Where templates are stored
```

## Use Cases

### Enterprise Security Focus

```yaml
generation:
  system_prompt: |
    Create enterprise-grade agent specifications with security as the top priority.
    All agents must comply with SOC 2 and GDPR requirements.

  custom_instructions: |
    - Include threat modeling
    - Specify data retention policies
    - Add audit logging requirements
    - Document compliance controls

  default_sections:
    - Purpose
    - Security & Compliance
    - Architecture
    - Data Handling
    - Guardrails
    - Audit & Logging
    - Implementation Notes
```

### Startup MVP Focus

```yaml
generation:
  system_prompt: |
    Create lean, MVP-focused agent specifications.
    Prioritize speed of implementation and iteration.

  custom_instructions: |
    - Keep implementations simple
    - Focus on core functionality
    - Document what NOT to build (scope control)

  default_sections:
    - MVP Purpose
    - Core User Stories
    - Simple Architecture
    - Essential Guardrails
    - Quick Implementation Notes
```

### API-First Development

```yaml
generation:
  custom_instructions: |
    - Define OpenAPI/REST endpoints
    - Include request/response examples
    - Specify error codes
    - Document rate limits

  default_sections:
    - Purpose
    - API Specification
    - Request/Response Schemas
    - Error Handling
    - Rate Limiting & Auth
    - Implementation Notes
```

## Editing the Config

You can edit the config file directly:

```bash
# Edit with your preferred editor
vim .agentstate/config.yaml
nano .agentstate/config.yaml
code .agentstate/config.yaml
```

Or programmatically if you're building tools on top of AgentState.

## Validation

The config is validated when loaded. If there are errors, AgentState will use default values and warn you.

## Version Control

The config file should be committed to version control so your team shares the same generation settings:

```bash
git add .agentstate/config.yaml
git commit -m "Add AgentState configuration"
```

## Environment-Specific Configs

For different environments (dev/staging/prod), you can use different config files:

```bash
# Development
cp .agentstate/config.yaml .agentstate/config.dev.yaml

# Production
cp .agentstate/config.yaml .agentstate/config.prod.yaml
```

Then load with:

```bash
AGENTSTATE_CONFIG=.agentstate/config.prod.yaml agentstate new "Agent"
```

(Note: Environment-specific config loading will be added in a future version)

## Next Steps

- See [Getting Started](getting-started.md) for basic usage
- See [Quick Reference](quick-reference.md) for all commands
- See [Examples](../examples/) for sample agents
