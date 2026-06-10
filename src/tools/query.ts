import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { proxyTool } from './common.js';

export function registerQueryTool(server: McpServer): void {
  server.registerTool(
    'synlake_query',
    {
      title: 'Query Cloud Infrastructure',
      description:
        'Describe what infrastructure you need (compute, storage, database, networking) and get the best option across AWS, GCP, and Azure with Terraform code and CLI commands ready to execute.',
      inputSchema: {
        intent: z.enum(['compute', 'storage', 'database', 'networking']),
        requirements: z.object({
          vcpus: z.number().int(),
          memory_gb: z.number(),
          storage_gb: z.number().int().optional(),
          gpu: z.boolean().optional(),
          region: z.string().optional(),
          os: z.string().optional(),
        }),
        constraints: z
          .object({
            max_monthly_budget: z.number().optional(),
            providers: z.array(z.enum(['aws', 'gcp', 'azure'])).optional(),
            availability: z.enum(['standard', 'high', 'critical']).optional(),
          })
          .optional(),
        output: z
          .object({
            include_terraform: z.boolean().optional(),
            include_cli: z.boolean().optional(),
            include_alternatives: z.boolean().optional(),
            max_alternatives: z.number().int().optional(),
          })
          .optional(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
    },
    (args) => proxyTool('synlake_query', args),
  );
}
