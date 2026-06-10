import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { proxyTool } from './common.js';

export function registerValidateTool(server: McpServer): void {
  server.registerTool(
    'synlake_validate',
    {
      title: 'Validate Execution Kit',
      description:
        'Validate a Terraform or CLI execution kit before deploying. Checks budget limits, security configuration, and returns warnings.',
      inputSchema: {
        provider: z.enum(['aws', 'gcp', 'azure']),
        execution_type: z.enum(['terraform', 'cli']),
        code: z.string(),
        agent_budget_limit: z.number().optional(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
    },
    (args) => proxyTool('synlake_validate', args),
  );
}
