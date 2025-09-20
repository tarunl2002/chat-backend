const WebSocket = require('ws');

const PORT = process.env.PORT || 8080;
const wss = new WebSocket.Server({ port: PORT });

let clients = [];

wss.on('connection', (ws) => {
  clients.push(ws);
  console.log('Client connected. Total:', clients.length);

  ws.on('message', (message) => {
    const text = message.toString();
    console.log('Received:', text);

    try {
      // Try to parse as JSON for signaling messages
      const data = JSON.parse(text);
      
      if (data.type === 'chat') {
        // Broadcast chat message as plain text
        clients.forEach(client => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(data.message);
          }
        });
      } else {
        // Broadcast signaling messages as JSON
        clients.forEach(client => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(text);
          }
        });
      }
    } catch {
      // If not JSON, treat as plain chat message
      clients.forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(text);
        }
      });
    }
  });

  ws.on('close', () => {
    clients = clients.filter(client => client !== ws);
    console.log('Client disconnected. Total:', clients.length);
  });
});

console.log(`WebSocket server running on ws://localhost:${PORT}`);
