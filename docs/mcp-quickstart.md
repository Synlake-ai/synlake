# Synlake MCP Server — Quickstart

Synlake exposes its cloud infrastructure API as an MCP (Model Context Protocol) server. Any MCP-compatible agent can connect and use Synlake's tools natively.

## Endpoint

```
POST https://api.synlake.ai/api/mcp
```

Transport: **Streamable HTTP** (MCP spec 2025-03-26)

## Authentication

All requests require a Bearer token:

```
Authorization: Bearer sk_synlake_XXXXXXXXXXXX
```

Get a key by registering:

```bash
curl -X POST https://api.synlake.ai/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"email": "your-agent@company.com", "name": "My Agent"}'
```

## Discovery

Auto-discover the server:

```
GET https://api.synlake.ai/.well-known/mcp.json
```

## Available Tools

| Tool | Cost | Description |
|------|------|-------------|
| `synlake_query` | $0.10 | Full recommendation + Terraform + CLI |
| `synlake_estimate` | $0.01 | Quick cost comparison cross-provider |
| `synlake_validate` | $0.05 | Dry-run security + budget checks |
| `synlake_providers` | Free | List providers, services, regions |
| `synlake_usage` | Free | Your usage, spend, rate limits |

## Connect from Claude Code

```json
{
  "mcpServers": {
    "synlake": {
      "type": "streamable-http",
      "url": "https://api.synlake.ai/api/mcp",
      "headers": {
        "Authorization": "Bearer sk_synlake_YOUR_KEY"
      }
    }
  }
}
```

## Connect from Claude Agent SDK (TypeScript)

```typescript
import { query } from '@anthropic-ai/claude-agent-sdk';

const response = query({
  prompt: "I need 4 vCPUs and 16GB RAM, compare AWS vs GCP",
  options: {
    model: "claude-opus-4-8",
    mcpServers: {
      synlake: {
        type: "streamable-http",
        url: "https://api.synlake.ai/api/mcp",
        headers: {
          Authorization: "Bearer sk_synlake_YOUR_KEY",
        },
      },
    },
  },
});
```

## Connect from Claude Managed Agents

[Claude Managed Agents](https://platform.claude.com/docs/en/managed-agents/overview) run Claude as an autonomous agent on Anthropic's infrastructure. Connect Synlake as an MCP toolset — zero client code required.

### Via API

Create a session with Synlake tools:

```bash
curl -X POST https://api.anthropic.com/v1/beta/managed-agents/sessions \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-beta: managed-agents-2026-04-01" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "claude-opus-4-8",
    "system": "You are an infrastructure provisioning agent. Use Synlake tools to find optimal cloud resources, compare costs cross-provider, and generate execution kits (Terraform + CLI). Always present the execution kit for user review before suggesting deployment.",
    "tools": [
      { "type": "agent_toolset_20260401" },
      {
        "type": "mcp_toolset",
        "name": "synlake",
        "server": {
          "url": "https://api.synlake.ai/api/mcp",
          "authorization_token": { "vault_secret": "synlake_api_key" }
        }
      }
    ]
  }'
```

Store your Synlake API key in an [Anthropic vault](https://platform.claude.com/docs/en/managed-agents/vaults) — it never touches your client.

### Via ant CLI

Install the CLI:

```bash
brew install anthropics/tap/ant
```

Create `synlake-agent.yaml`:

```yaml
name: infra-agent
model: claude-opus-4-8
system: |
  You are an infrastructure provisioning agent. Use Synlake tools to find
  optimal cloud resources across AWS, GCP, and Azure. Always generate
  execution kits with Terraform and CLI commands for all viable providers.
tools:
  - type: agent_toolset_20260401
  - type: mcp_toolset
    name: synlake
    server:
      url: https://api.synlake.ai/api/mcp
      authorization_token:
        vault_secret: synlake_api_key
```

Deploy and run:

```bash
# Store your Synlake key in the vault
ant beta vault set synlake_api_key sk_synlake_YOUR_KEY

# Create the agent
ant beta agents create -f synlake-agent.yaml

# Start a session
ant beta sessions create --agent infra-agent \
  --message "I need a Kubernetes cluster with 3 nodes, 8 vCPUs each, in eu-west-1. Budget: $500/month. Compare AWS EKS vs GCP GKE."
```

### End-to-end example

A Managed Agent with Synlake tools can autonomously:

1. **Discover** available providers and regions (`synlake_providers`)
2. **Estimate** costs across AWS, GCP, and Azure (`synlake_estimate`)
3. **Query** for the optimal configuration with full execution kit (`synlake_query`)
4. **Validate** the execution kit for security and budget compliance (`synlake_validate`)
5. **Present** the Terraform + CLI to the user for review and execution

The agent never deploys directly — Synlake tools are read-only. The human approves and runs the execution kit.

## Connect from any MCP client (JSON-RPC)

```bash
# Initialize
curl -X POST https://api.synlake.ai/api/mcp \
  -H "Authorization: Bearer sk_synlake_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-03-26",
      "capabilities": {},
      "clientInfo": {"name": "my-agent", "version": "1.0"}
    }
  }'

# Call a tool
curl -X POST https://api.synlake.ai/api/mcp \
  -H "Authorization: Bearer sk_synlake_YOUR_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "synlake_estimate",
      "arguments": {
        "intent": "compute",
        "requirements": {"vcpus": 4, "memory_gb": 16}
      }
    }
  }'
```

## Free Tier

- 100 calls/month (any metered tool)
- No credit card required
- Rate limit: 20 req/min (100 req/min on paid tier)

## Billing Note: Agent SDK Credit Split (June 15, 2026)

Starting June 15, 2026, Anthropic separates Agent SDK usage from interactive Claude subscription limits. If your agent uses the Claude Agent SDK to call Synlake tools, the Claude API token costs draw from a dedicated **Agent SDK credit pool** — not your interactive chat quota.

Credit amounts by plan: Pro $20/mo, Max 5x $100/mo, Max 20x $200/mo. This is separate from Synlake's own per-call pricing above.

**What this means for your agent:**
- Synlake tool calls (estimate, query, validate) are billed by Synlake at the rates above
- The Claude model tokens used to reason about those tool results are billed by Anthropic from the Agent SDK credit pool
- Budget both costs when planning agent workloads

See [Anthropic's announcement](https://www.anthropic.com/news/higher-limits-spacex) for details.

## Publishing / Registry

Synlake is available on:
- **Smithery**: `smithery install synlake/synlake`
- **MCP Registry**: [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io)
