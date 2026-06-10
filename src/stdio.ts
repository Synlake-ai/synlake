import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createSynlakeMcpServer } from './server.js';

async function main() {
  const server = createSynlakeMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Synlake MCP Server running on stdio');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
