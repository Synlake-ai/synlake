import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { proxyTool } from './common.js';

export function registerEstimateTool(server: McpServer): void {
  server.registerTool(
    'synlake_estimate',
    {
      title: 'Estimate Infrastructure Costs',
      description:
        'Get quick cost estimates across AWS, GCP, and Azure for your infrastructure needs. Returns the cheapest option and savings percentage.',
      inputSchema: {
        intent: z.enum(['compute', 'storage', 'database', 'networking']),
        requirements: z.object({
          vcpus: z.number().int(),
          memory_gb: z.number(),
        }),
        providers: z.array(z.enum(['aws', 'gcp', 'azure'])).optional(),
      },
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
    },
    (args) => proxyTool('synlake_estimate', args),
  );
}
