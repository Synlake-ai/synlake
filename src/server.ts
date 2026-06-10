import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerEstimateTool } from './tools/estimate.js';
import { registerProvidersTool } from './tools/providers.js';
import { registerQueryTool } from './tools/query.js';
import { registerUsageTool } from './tools/usage.js';
import { registerValidateTool } from './tools/validate.js';

export const SERVER_INFO = {
  name: 'synlake',
  version: '0.1.1',
  title: 'Synlake — Cloud Infrastructure for AI Agents',
} as const;

export function createSynlakeMcpServer(): McpServer {
  const server = new McpServer(SERVER_INFO, {
    capabilities: {
      tools: {},
    },
    instructions:
      'Use these tools to discover, compare, and validate cloud infrastructure across AWS, GCP, and Azure. All tools are read-only — they never deploy resources directly. After receiving execution kits (Terraform / CLI), the agent presents them to the user for review and execution.',
  });

  registerQueryTool(server);
  registerEstimateTool(server);
  registerValidateTool(server);
  registerProvidersTool(server);
  registerUsageTool(server);

  return server;
}
