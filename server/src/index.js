require('dotenv').config();
const http = require('http');
const app = require('./app');
const { setupRealtime } = require('./services/realtime');

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);
setupRealtime(server);

server.listen(PORT, () => {
  console.log(`SIMPUL server running on http://localhost:${PORT}`);
});
