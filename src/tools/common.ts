import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { callTool } from '../client.js';

export function jsonContent(data: unknown): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(data) }],
  };
}

export function errorContent(code: string, message: string): CallToolResult {
  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: { code, message } }),
      },
    ],
  };
}

export async function proxyTool(
  toolName: string,
  args: unknown,
): Promise<CallToolResult> {
  try {
    const result = await callTool(toolName, args);
    // The remote server returns MCP CallToolResult format
    if (
      result &&
      typeof result === 'object' &&
      'content' in (result as Record<string, unknown>)
    ) {
      return result as CallToolResult;
    }
    return jsonContent(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return errorContent('REMOTE_ERROR', message);
  }
}
