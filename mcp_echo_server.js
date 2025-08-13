// mcp_echo_server.js
// 교육용 최소 MCP WebSocket 서버 (에코 툴 1개)
const WebSocket = require('ws');

const server = new WebSocket.Server({ host: '127.0.0.1', port: 8787 }, () => {
  console.log('MCP demo server running on ws://127.0.0.1:8787');
});

server.on('connection', (ws) => {
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }

    const { method, id } = msg;

    if (method === 'initialize') {
      ws.send(JSON.stringify({
        jsonrpc: '2.0', id,
        result: {
          serverInfo: { name: 'demo-echo', version: '0.0.1' },
          capabilities: { tools: { listChanged: true } }
        }
      }));
      // 툴 목록 갱신 이벤트
      ws.send(JSON.stringify({ jsonrpc: '2.0', method: 'tools/listChanged', params: {} }));
      return;
    }

    if (method === 'tools/list') {
      ws.send(JSON.stringify({
        jsonrpc: '2.0', id,
        result: {
          tools: [{
            name: 'echo',
            description: 'Echo back the input text.',
            inputSchema: {
              type: 'object',
              properties: { text: { type: 'string', description: 'Text to echo' } },
              required: ['text']
            }
          }]
        }
      }));
      return;
    }

    if (method === 'tools/call') {
      const params = msg.params || {};
      const tool = params.name;
      const args = params.arguments || {};
      if (tool === 'echo') {
        ws.send(JSON.stringify({
          jsonrpc: '2.0', id,
          result: { content: [{ type: 'text', text: `[echo] ${args.text || ''}` }] }
        }));
      } else {
        ws.send(JSON.stringify({
          jsonrpc: '2.0', id,
          result: { isError: true, content: [{ type: 'text', text: `Unknown tool: ${tool}` }] }
        }));
      }
      return;
    }

    // 기타 메서드: 빈 결과
    if (id !== undefined) {
      ws.send(JSON.stringify({ jsonrpc: '2.0', id, result: {} }));
    }
  });
});
