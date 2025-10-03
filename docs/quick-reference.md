# AgentState Quick Reference

## Commands

### Initialize Project
```bash
agentstate init
```
Creates `.agentstate/` directory with configuration.

### Generate Agent
```bash
agentstate new "Description of agent"
agentstate new "Email service" --status=production --token-budget=5000
```

### Validate
```bash
agentstate lint                      # All agents
agentstate lint agents/payment.md    # Specific file
```

### Export
```bash
agentstate export agents/payment.md --format=claude
agentstate export agents/payment.md --format=openai --output=system-prompt.json
```

## AgentState.md Format

```yaml
---
agent:
  name: kebab-case-name
  description: Brief description (10-200 chars)
  version: 1.0.0
  status: prototype|pilot|production
  owner: "@username"
  tags: [tag1, tag2]

always_include:
  - Rule to always follow
  - Another important rule

context:
  sources:
    - type: code|doc|api|database
      path: ./path/to/source
      description: What this source provides

capabilities:
  inputs: [input1, input2]
  outputs: [output1, output2]
  integrations: [service1, service2]

performance:
  token_budget: 4000
  success_rate: 0.95
  avg_latency_ms: 500

tests:
  required: true
  types: [unit, integration, contract, e2e]
---

# Purpose
What and why

# User Stories
- As a [role], I want to [action]

# Architecture
How it works

# Guardrails
- NEVER do X
- ALWAYS do Y

# Implementation Notes
Key decisions and gotchas
```

## Configuration

`.agentstate/config.yaml`:

```yaml
version: 1
project:
  name: project-name
  description: Project description

always_include:
  - Global rule 1
  - Global rule 2

providers:
  llm:
    type: anthropic
    model: claude-3-5-sonnet-20241022
    api_key_env: ANTHROPIC_API_KEY

optimization:
  default_token_budget: 4000
  strategy: balanced  # balanced|aggressive|conservative

storage:
  agent_dir: ./agentstate/agents
  template_dir: ./agentstate/templates
```

## Environment Variables

```bash
export ANTHROPIC_API_KEY=your-key-here
```

Or in `.env`:
```
ANTHROPIC_API_KEY=your-key-here
```

## Directory Structure

```
your-project/
├── .agentstate/
│   ├── config.yaml
│   └── embeddings.db
├── agentstate/
│   ├── agents/
│   │   ├── agent1.md
│   │   └── agent2.md
│   └── templates/
│       └── custom.md
└── .gitignore
```

## Git Integration

Add to `.gitignore`:
```
.agentstate/embeddings.db
```

Commit agent files:
```bash
git add agentstate/
git commit -m "feat: add payment processor agent"
```

## Common Patterns

### Prototype Agent (Quick Iteration)
```yaml
status: prototype
token_budget: 2000
tests:
  required: false
```

### Pilot Agent (Testing)
```yaml
status: pilot
token_budget: 4000
tests:
  required: true
  types: [unit, integration]
```

### Production Agent (Critical)
```yaml
status: production
token_budget: 6000
success_rate: 0.99
tests:
  required: true
  types: [unit, integration, contract, e2e]
```

## Optimization Strategies

### Conservative
- Preserves all detail
- Light compression only
- Use for critical agents

### Balanced (Default)
- Removes optional sections
- Moderate compression
- Good for most agents

### Aggressive
- Heavy compression
- Summarization
- Use when token budget is tight

## Validation Checks

 **Passes:**
- Schema validation
- Token budget respected
- No secrets detected
- Required sections present

 **Warnings:**
- Token budget exceeded (soft limit)
- Optional sections missing
- Recommendations

 **Errors:**
- Invalid YAML/schema
- Secrets detected
- Malformed structure

## Tips

1. **Start Small**: Begin with prototype status
2. **Iterate**: Refine based on real usage
3. **Version Control**: Commit every change
4. **Review**: Use PRs for agent changes
5. **Optimize**: Run lint regularly
6. **Reuse**: Similar agents provide context
7. **Document**: Clear purpose and guardrails
8. **Test**: Validate before committing

## Troubleshooting

### "API key not set"
```bash
export ANTHROPIC_API_KEY=sk-...
```

### "Token budget exceeded"
Increase budget or optimize:
```yaml
performance:
  token_budget: 6000  # Increase
```

Or run optimizer (coming soon):
```bash
agentstate optimize agent.md
```

### "Schema validation failed"
Check YAML syntax and required fields:
```bash
agentstate lint agent.md
```

### File not found
Check paths are relative to project root:
```yaml
context:
  sources:
    - path: ./src/payments/  # ✓ Correct
    - path: src/payments/    # ✓ Also works
    - path: /absolute/path   #  Avoid
```

## Resources

- [Full Documentation](getting-started.md)
- [Examples](../examples/)
- [Templates](../templates/)
- [Architecture](../ARCHITECTURE.md)
- [Contributing](../CONTRIBUTING.md)
