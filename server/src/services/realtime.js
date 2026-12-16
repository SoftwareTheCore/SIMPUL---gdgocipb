const jwt = require('jsonwebtoken');
const { WebSocketServer } = require('ws');

let wss = null;

function publish(payload, predicate = () => true) {
  if (!wss) return;
  const encoded = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState !== 1) return;
    if (predicate(client.user)) client.send(encoded);
  });
}

function setupRealtime(httpServer) {
  wss = new WebSocketServer({ server: httpServer, path: '/ws/chat' });

  wss.on('connection', (socket, request) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      const token = url.searchParams.get('token');
      if (!token) throw new Error('Missing token');
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      socket.close(1008, 'Unauthorized');
      return;
    }

    socket.on('error', () => {});
  });

  return wss;
}

module.exports = { setupRealtime, publish };
