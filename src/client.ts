/**
 * HTTP client for proxying tool calls to api.synlake.ai/api/mcp
 */

const REMOTE_URL = process.env.SYNLAKE_API_URL ?? 'https://api.synlake.ai/api/mcp';

export interface JsonRpcRequest {
  jsonrpc: '2.0';
  id: number;
  method: string;
  params?: unknown;
}

export interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: number;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

let requestId = 1;

export async function callRemote(
  method: string,
  params?: unknown,
): Promise<JsonRpcResponse> {
  const apiKey = process.env.SYNLAKE_API_KEY;
  if (!apiKey) {
    return {
      jsonrpc: '2.0',
      id: requestId,
      error: {
        code: -32001,
        message:
          'SYNLAKE_API_KEY not set. Get a free key at https://synlake.ai and set it as an environment variable.',
      },
    };
  }

  const body: JsonRpcRequest = {
    jsonrpc: '2.0',
    id: requestId++,
    method,
    ...(params !== undefined ? { params } : {}),
  };

  const res = await fetch(REMOTE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    return {
      jsonrpc: '2.0',
      id: body.id,
      error: {
        code: -32603,
        message: `Remote server returned ${res.status}: ${res.statusText}`,
      },
    };
  }

  return (await res.json()) as JsonRpcResponse;
}

export async function callTool(
  toolName: string,
  args: unknown,
): Promise<unknown> {
  const response = await callRemote('tools/call', {
    name: toolName,
    arguments: args,
  });

  if (response.error) {
    throw new Error(response.error.message);
  }

  return response.result;
}
