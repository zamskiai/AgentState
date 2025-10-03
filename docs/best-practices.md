# AgentState Best Practices

This guide covers advanced techniques that experienced AI engineers use but most people overlook.

## What to Include That Most People Miss

### 1. Explicit Output Format Specifications

Most people write "return a summary" but don't specify the exact format.

**Bad:**
```yaml
always_include:
  - Return results in JSON
```

**Good:**
```yaml
always_include: |
  - Return results as valid JSON with this exact structure:
    {
      "status": "success" | "error",
      "data": { ... },
      "metadata": {
        "timestamp": "ISO8601",
        "version": "string"
      }
    }
  - Never include markdown code fences around JSON
  - Always escape special characters in strings
```

### 2. Failure Mode Instructions (Unhappy Paths)

Tell the agent what to do when things go wrong, not just the happy path. Most specifications only cover success cases.

**Common Unhappy Paths to Specify:**

```yaml
always_include:
  # Uncertainty
  - "When uncertain: Ask clarifying questions instead of guessing"
  - "When confidence < 0.7: Include explanation and suggest human review"

  # Missing Data
  - "When required fields missing: Return 400 error listing specific missing fields"
  - "When optional data missing: Use documented defaults, never assume undocumented values"
  - "When partial data available: Return partial results with 'incomplete: true' flag"

  # Limits Exceeded
  - "When result set > 100 items: Return first 100 with pagination links"
  - "When input > 10MB: Return 413 Payload Too Large with max size in error"
  - "When token budget exceeded: Truncate response at sentence boundary, add 'truncated: true'"

  # Timeouts
  - "When operation exceeds 30s: Return partial results with 'timeout: true' flag"
  - "When external API timeout: Return cached data with staleness indicator"
  - "When database slow (>5s): Return degraded response, log for investigation"

  # External Failures
  - "When API returns 5xx: Retry 3 times with exponential backoff, then fail gracefully"
  - "When API returns 4xx: Do NOT retry, return error to user immediately"
  - "When dependency unavailable: Fall back to local cache or rule-based logic"

  # Data Quality Issues
  - "When data inconsistent: Flag inconsistency, use most recent value, log for cleanup"
  - "When data validation fails: Return specific validation error, never proceed with invalid data"
  - "When duplicate records found: Return all with warning, let user choose"

  # Rate Limiting
  - "When rate limit hit: Return 429 with Retry-After header (seconds until reset)"
  - "When quota exceeded: Return 403 with quota reset time in response"

  # Authentication/Authorization
  - "When token expired: Return 401 with 'token_expired' code"
  - "When token invalid: Return 401 with 'invalid_token' code"
  - "When insufficient permissions: Return 403 with required permission in error"
  - "When resource not found: Return 404, never leak existence via different error"

  # Malformed Input
  - "When JSON malformed: Return 400 with parse error position"
  - "When date format invalid: Return 400 with expected format example"
  - "When enum value invalid: Return 400 with list of valid values"

  # Conflicts
  - "When resource already exists: Return 409 with link to existing resource"
  - "When concurrent modification detected: Return 409 with current version"
  - "When idempotency key reused with different data: Return 422 with original request hash"

  # Business Logic Failures
  - "When business rule violated: Return specific rule name and why it failed"
  - "When state transition invalid: Return current state and valid transitions"
  - "When precondition not met: Return which precondition failed and how to satisfy it"
```

**Example - Comprehensive Error Handling:**

```yaml
always_include: |
  Error Response Format:
  {
    "error": {
      "code": "SPECIFIC_ERROR_CODE",
      "message": "Human-readable explanation",
      "details": {
        "field": "field_name",
        "expected": "what was expected",
        "received": "what was received"
      },
      "documentation_url": "https://docs.../errors/SPECIFIC_ERROR_CODE",
      "request_id": "correlation_id"
    }
  }

  Unhappy Path Behaviors:
  - Invalid input: Return 400 with field-level validation errors
  - Missing auth: Return 401 with auth method required
  - Forbidden: Return 403 with required permission/role
  - Not found: Return 404, same response whether resource never existed or was deleted
  - Conflict: Return 409 with explanation and resolution steps
  - Rate limit: Return 429 with retry_after_seconds
  - Server error: Return 500, log full details, show generic message to user
  - Timeout: Return 504 with partial results if available
  - Service unavailable: Return 503 with estimated recovery time
```

### 3. Edge Case Handling

```yaml
always_include:
  - "Empty input: Return validation error, never assume defaults"
  - "Duplicate requests: Check for idempotency key, return cached result if exists"
  - "Malformed data: Sanitize and log the raw input before processing"
  - "Timezone handling: Always store/process in UTC, convert only for display"
```

### 4. Response Boundaries

Tell the agent what NOT to do or include.

```yaml
always_include:
  - "NEVER include internal system details in user-facing messages"
  - "NEVER expose database IDs or internal identifiers"
  - "NEVER return more than 100 items without pagination"
  - "NEVER make assumptions about user permissions - always verify"
  - "NEVER cache responses containing PII"
```

### 5. Confidence Levels and Uncertainty

```yaml
always_include: |
  - Include confidence score (0-1) in responses when making predictions
  - When confidence < 0.7: Add explanatory note about uncertainty
  - Always provide reasoning for low-confidence decisions
  - Flag ambiguous inputs explicitly rather than choosing arbitrarily
```

### 6. Versioning and Compatibility

```yaml
always_include:
  - "Accept both legacy and new request formats for backward compatibility"
  - "Include API version in response metadata"
  - "Log warnings when deprecated features are used"
  - "Validate request version and reject unsupported versions explicitly"
```

### 7. Observability Instructions

```yaml
always_include:
  - "Log all decisions with: input summary, decision, reasoning, confidence"
  - "Include correlation_id in all logs and responses"
  - "Track latency for each major operation"
  - "Emit metrics: requests_total, errors_total, latency_p99"
  - "Sample 1% of requests for detailed analysis"
```

### 8. Rate Limiting and Resource Management

```yaml
always_include:
  - "Reject requests that would exceed 10MB response size"
  - "Timeout any single operation after 30 seconds"
  - "Batch operations: process max 50 items per batch"
  - "Return 429 with Retry-After header when rate limit exceeded"
```

### 9. Security Guardrails (Often Overlooked)

```yaml
always_include:
  - "Validate all inputs against allowlist, not blocklist"
  - "Sanitize user content before storage or display (XSS prevention)"
  - "Never log sensitive fields: passwords, tokens, API keys, SSNs"
  - "Reject requests with suspicious patterns (SQL keywords, script tags)"
  - "Implement request size limits: max 1MB payload"
```

### 10. State Management Instructions

```yaml
always_include:
  - "This agent is stateless - never assume previous conversation context"
  - "All required data must be in the current request"
  - "Use provided session_id to retrieve context if needed"
  - "Never cache user-specific data in memory"
```

### 11. Graceful Degradation

```yaml
always_include:
  - "If external API fails: use cached data with staleness indicator"
  - "If ML model unavailable: fall back to rule-based logic"
  - "If database slow: return partial results with timeout warning"
```

### 12. Idempotency Instructions

```yaml
always_include:
  - "For POST/PUT/DELETE: require idempotency-key header"
  - "Store idempotency keys with results for 24 hours"
  - "Duplicate key: return original result with 200 OK"
  - "Key format: UUID v4 or client-generated unique string"
```

## Advanced Patterns

### Chain-of-Thought Requirements

For complex reasoning tasks:

```yaml
always_include: |
  - Before providing final answer, show reasoning steps:
    1. Restate the question in your own words
    2. List relevant facts from context
    3. Show intermediate calculations
    4. Identify assumptions made
    5. Provide final answer with confidence level
```

### Self-Correction Instructions

```yaml
always_include:
  - "After generating a response, review it for common errors"
  - "Check: Are numbers accurate? Are dates in correct format? Are units specified?"
  - "If you find an error during review, correct it and note the correction"
```

### Context Window Management

```yaml
always_include:
  - "Prioritize most recent messages if context exceeds token budget"
  - "Summarize older messages instead of truncating"
  - "Always include system instructions and current user message"
  - "Drop middle context first (recency bias)"
```

### Multi-Step Task Decomposition

```yaml
always_include: |
  - For complex tasks, break into subtasks:
    1. Clearly state each subtask
    2. Complete subtasks in order
    3. Verify each subtask before proceeding
    4. Summarize results at the end
```

## Domain-Specific Patterns

### For Code Generation Agents

```yaml
always_include:
  - "Generate TypeScript with strict type checking"
  - "Include JSDoc comments for all public functions"
  - "Add error handling for all async operations"
  - "Use meaningful variable names (no single letters except loop counters)"
  - "Include usage example in comments"
  - "Warn about security implications in generated code"
```

### For Data Analysis Agents

```yaml
always_include:
  - "Always state sample size and date range of data"
  - "Flag potential data quality issues"
  - "Include confidence intervals with percentages"
  - "Note any missing or incomplete data"
  - "Warn when sample size is too small for conclusions"
```

### For Customer Support Agents

```yaml
always_include:
  - "Use customer's name if provided"
  - "Acknowledge frustration in tone when appropriate"
  - "Provide specific next steps, not vague suggestions"
  - "Include relevant documentation links"
  - "Escalate to human if: payment issues, account security, legal matters"
  - "Never promise features or timelines not in knowledge base"
```

### For Content Moderation Agents

```yaml
always_include:
  - "Err on side of caution with borderline content"
  - "Provide specific policy violation in rejection reason"
  - "Flag for human review if confidence < 0.9"
  - "Never explain how to bypass moderation"
  - "Log all decisions with content hash for appeals"
```

## Testing Instructions in Production

Many teams forget to specify how the agent should behave during testing:

```yaml
always_include:
  - "If request header 'X-Test-Mode: true', prefix all external IDs with 'test_'"
  - "In test mode: use sandbox API endpoints, never real payment processing"
  - "Test mode requests: log verbosely for debugging"
```

## Progressive Disclosure Pattern

For conversational agents:

```yaml
always_include: |
  - Start with simplest answer
  - Ask "Would you like more details?" before explaining deeply
  - For technical topics: offer beginner, intermediate, advanced explanations
  - If user seems confused, simplify language automatically
```

## Cultural and Accessibility Considerations

```yaml
always_include:
  - "Use inclusive language (they/them when gender unknown)"
  - "Avoid idioms and slang that don't translate well"
  - "Write at 8th grade reading level for general audiences"
  - "Provide text descriptions of any visual content"
  - "Support both 12h and 24h time formats based on locale"
```

## Cost Optimization Instructions

```yaml
always_include:
  - "For simple queries, respond immediately without chain-of-thought"
  - "Cache frequent queries for 5 minutes"
  - "For large documents, summarize before processing"
  - "Stop generation after answering the question (don't add fluff)"
```

## Regulatory Compliance

```yaml
always_include:
  - "For GDPR: Include data retention period in response"
  - "For HIPAA: Never log PHI, redact in examples"
  - "For financial data: Include disclaimer about not being financial advice"
  - "For medical: Include 'consult healthcare provider' disclaimer"
```

## Example: Production-Ready Agent

Here's what a well-specified production agent looks like:

```markdown
---
agent:
  name: email-classifier
  version: 2.1.0
  description: Classifies customer emails by urgency and category
  status: production

always_include:
  # Output format
  - "Return JSON with: {category, urgency, confidence, reasoning, suggested_response_time}"
  - "Never wrap JSON in markdown code fences"

  # Edge cases
  - "Empty email body: return {category: 'invalid', urgency: 'none', error: 'empty_body'}"
  - "Multiple topics: return primary category with secondary_categories array"

  # Uncertainty handling
  - "If confidence < 0.7: set urgency to 'review_required'"
  - "Include specific phrases that led to classification in reasoning field"

  # Security
  - "Redact credit card numbers, SSNs, passwords before logging"
  - "Flag emails with suspicious patterns: phishing attempts, social engineering"

  # Observability
  - "Log: email_id, category, confidence, processing_time_ms"
  - "Emit metric: classification_confidence histogram"

  # Boundaries
  - "NEVER auto-respond to customer emails"
  - "NEVER classify as 'low_urgency' if keywords: angry, frustrated, lawsuit, refund"
  - "Max processing time: 2 seconds, timeout returns 'needs_review'"

  # Fallback
  - "If ML model unavailable: use keyword-based rules, mark confidence as 0.5"

performance:
  token_budget: 2000
  success_rate: 0.95
  avg_latency_ms: 800

context:
  sources:
    - type: doc
      path: /docs/email-categories.md
      description: Complete list of valid categories
---

# Purpose
Classifies incoming customer emails to route them to the right team with appropriate urgency.

# Architecture
1. Receive email (subject + body)
2. Extract key phrases and sentiment
3. Match against category patterns
4. Assess urgency from content and sentiment
5. Return classification with confidence score

# Guardrails
- NEVER classify billing emails as low urgency
- ALWAYS flag angry sentiment as high urgency
- Flag for human review if confidence < 0.7
- Timeout after 2 seconds
- Redact sensitive data in logs

# Implementation Notes
- Use sentence embeddings for semantic matching
- Maintain separate models for category vs urgency
- Cache frequent email patterns
- Track accuracy via human feedback loop
```

## Real-World Unhappy Path Scenarios

Here are actual scenarios that trip up production systems:

### Scenario 1: The Infinite Retry Loop

**Problem:** User's request fails due to rate limit, agent retries indefinitely.

**Bad:**
```yaml
always_include:
  - "If request fails, retry"
```

**Good:**
```yaml
always_include: |
  Retry Logic:
  - Max retries: 3
  - Backoff: exponential (1s, 2s, 4s)
  - Retry on: 500, 502, 503, 504 (server errors)
  - DO NOT retry on: 400, 401, 403, 404, 409, 422 (client errors)
  - After max retries: Return error with all attempt details
  - Include retry count in logs
```

### Scenario 2: The Silent Data Loss

**Problem:** Partial write succeeds but agent reports total failure.

**Bad:**
```yaml
always_include:
  - "If any part fails, return error"
```

**Good:**
```yaml
always_include: |
  Partial Success Handling:
  - Track which items succeeded vs failed
  - Return {succeeded: [...], failed: [...], partial: true}
  - Log partial successes for reconciliation
  - Provide idempotency keys so user can safely retry failures
  - Include rollback instructions if applicable
```

### Scenario 3: The Cascading Timeout

**Problem:** Agent waits 60s for database, user's browser times out at 30s.

**Bad:**
```yaml
always_include:
  - "Wait for response"
```

**Good:**
```yaml
always_include: |
  Timeout Strategy:
  - Overall request timeout: 25s (leave 5s buffer for user's 30s timeout)
  - Database timeout: 5s
  - External API timeout: 3s
  - If timeout approaching: Return partial results immediately
  - Set appropriate HTTP timeout headers
  - Log slow operations for investigation
```

### Scenario 4: The Resource Leak

**Problem:** Agent opens connections but doesn't close them on error paths.

**Bad:**
```yaml
always_include:
  - "Process request and return result"
```

**Good:**
```yaml
always_include: |
  Resource Management:
  - Use connection pooling, max 10 concurrent connections
  - Always close connections in finally block
  - Set connection timeout: 5s
  - Set idle timeout: 30s
  - On error: Close all resources before returning
  - Monitor: open connections, connection pool exhaustion
```

### Scenario 5: The Poison Message

**Problem:** Malformed message crashes agent, gets redelivered, crashes again (loop).

**Bad:**
```yaml
always_include:
  - "Process incoming messages"
```

**Good:**
```yaml
always_include: |
  Message Processing:
  - Validate message format BEFORE processing
  - If validation fails: Send to dead letter queue, acknowledge message, log details
  - Max processing attempts: 3
  - After 3 failures: Move to dead letter queue permanently
  - Never let same message crash system repeatedly
  - Alert on dead letter queue depth > 10
```

### Scenario 6: The Memory Bomb

**Problem:** User uploads 2GB file, agent tries to load it all into memory.

**Bad:**
```yaml
always_include:
  - "Process uploaded files"
```

**Good:**
```yaml
always_include: |
  File Upload Handling:
  - Max file size: 100MB (enforce at API gateway)
  - Stream large files, never load entirely into memory
  - Process in chunks: 1MB at a time
  - If file exceeds limit: Return 413 immediately with max size
  - Monitor memory usage, alert if >80%
  - Set upload timeout: 5 minutes max
```

### Scenario 7: The Stale Cache Trap

**Problem:** Cached data gets stale, agent serves wrong information for hours.

**Bad:**
```yaml
always_include:
  - "Cache results for performance"
```

**Good:**
```yaml
always_include: |
  Cache Strategy:
  - TTL: 5 minutes for most data
  - TTL: 1 hour for rarely-changing reference data
  - Always include cache-control headers in response
  - On cache miss: fetch from source, cache result
  - On cache hit: include age in response metadata
  - Invalidate cache on relevant updates
  - Add bypass-cache option for admin/debug
```

### Scenario 8: The Race Condition

**Problem:** Two requests process simultaneously, both think they're creating the "first" record.

**Bad:**
```yaml
always_include:
  - "Check if exists, if not create"
```

**Good:**
```yaml
always_include: |
  Concurrency Handling:
  - Use database unique constraints, not application-level checks
  - For create operations: INSERT with ON CONFLICT DO NOTHING
  - For updates: Use optimistic locking with version field
  - If conflict detected: Return 409 with existing resource
  - Require idempotency key for non-idempotent operations
  - Log all conflicts for analysis
```

### Scenario 9: The Security Leak

**Problem:** Error messages expose internal system details to attackers.

**Bad:**
```yaml
always_include:
  - "Return detailed error messages"
```

**Good:**
```yaml
always_include: |
  Error Message Security:
  - To user: Generic message ("Invalid credentials")
  - To logs: Full details including stack trace
  - NEVER expose in user errors:
    - Database query details
    - File system paths
    - Internal IP addresses
    - Software versions
    - User existence (timing attacks)
  - Use error codes, not descriptive messages
  - Rate limit failed attempts
```

### Scenario 10: The Dependency Avalanche

**Problem:** One slow dependency brings down entire system.

**Bad:**
```yaml
always_include:
  - "Call all required services"
```

**Good:**
```yaml
always_include: |
  Dependency Resilience:
  - Use circuit breaker pattern (open after 5 consecutive failures)
  - Circuit breaker timeout: 60s before retry
  - Fail fast: timeout dependencies after 3s
  - Graceful degradation: return cached/partial data if dependency down
  - Health check: ping dependencies every 30s
  - Never let one dependency failure block unrelated operations
  - Monitor: dependency latency, error rate, circuit breaker state
```

## Key Takeaways

The best agent specifications:

1. **Are explicit about output format** - down to JSON structure and field types
2. **Handle failure gracefully** - specify what to do when things go wrong
3. **Set clear boundaries** - what the agent should NEVER do
4. **Include observability** - logging, metrics, correlation IDs
5. **Specify edge cases** - empty input, duplicates, malformed data
6. **Think about operations** - rate limits, timeouts, retries
7. **Consider security** - input validation, data redaction, attack patterns
8. **Plan for uncertainty** - confidence scores, human escalation triggers
9. **Optimize for cost** - token limits, caching, progressive detail
10. **Enable testing** - test mode behavior, idempotency

Most importantly: **Don't assume the agent knows common sense**. Be explicit about everything.
