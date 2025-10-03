---
agent:
  name: my-agent
  description: Brief description of what this agent does
  version: 1.0.0
  status: prototype
  owner: "@your-name"
  tags:
    - category1
    - category2

always_include:
  - Key rule that should always be followed
  - Another important guideline

context:
  sources:
    - type: code
      path: ./src/
      description: Main source code
    - type: doc
      path: ./docs/
      description: Documentation

capabilities:
  inputs:
    - input_type_1
    - input_type_2
  outputs:
    - output_type_1
  integrations:
    - service_name

performance:
  token_budget: 4000
  success_rate: 0.95
  avg_latency_ms: 500

tests:
  required: true
  types:
    - unit
    - integration
---

# Purpose

Clear, concise description of what this agent does and why it exists.

# User Stories

- As a [user type], I want to [action] so that [benefit]
- As a [system], I need to [action] to [reason]

# Architecture

High-level overview of how this agent works:

1. Step 1
2. Step 2
3. Step 3

## Integration Points

- **System A**: Purpose of integration
- **System B**: Purpose of integration

# Guardrails

- **NEVER** do something dangerous
- **ALWAYS** validate inputs
- **NEVER** expose sensitive data

# Implementation Notes

## Key Decisions

- Why you chose approach X over Y
- Important trade-offs

## Testing Strategy

- How to test this agent
- Test data and scenarios

## Performance Considerations

- Optimization techniques
- Resource constraints
