import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { proxyTool } from './common.js';

export function registerProvidersTool(server: McpServer): void {
  server.registerTool(
    'synlake_providers',
    {
      title: 'List Cloud Providers',
      description:
        'Get the list of supported cloud providers (AWS, GCP, Azure) with available services, regions, and last pricing update.',
      inputSchema: {},
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
      },
    },
    () => proxyTool('synlake_providers', {}),
  );
}
