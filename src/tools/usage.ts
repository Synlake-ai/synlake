import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { proxyTool } from './common.js';

export function registerUsageTool(server: McpServer): void {
  server.registerTool(
    'synlake_usage',
    {
      title: 'Check API Usage',
      description:
        'Check your current API usage, rate limits, total infrastructure deployed, and remaining budget.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
    },
    () => proxyTool('synlake_usage', {}),
  );
}
