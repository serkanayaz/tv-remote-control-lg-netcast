const { WebSocketServer } = require('ws');

function createWsServer(server) {
  const wss = new WebSocketServer({ server, path: '/ws' });
  const clients = new Set();

  wss.on('connection', (ws) => {
    clients.add(ws);
    ws.on('close', () => clients.delete(ws));
    ws.on('error', () => clients.delete(ws));
  });

  function broadcast(event, data) {
    const message = JSON.stringify({ event, data, ts: Date.now() });
    for (const ws of clients) {
      if (ws.readyState === ws.OPEN) {
        ws.send(message);
      }
    }
  }

  return { wss, broadcast };
}

module.exports = { createWsServer };
