require('dotenv').config();
const http = require('http');
const express = require('express');
const { RoapClient } = require('./roap-client');
const { createRouter } = require('./routes');
const { createConfigRouter } = require('./config-routes');
const { createWsServer } = require('./ws');

const TV_IP = process.env.TV_IP || '192.168.1.100';
const TV_PIN = process.env.TV_PIN || '299129';
const HOST = process.env.HOST || '0.0.0.0';
const PORT = parseInt(process.env.PORT) || 3300;

const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

const server = http.createServer(app);

const client = new RoapClient(TV_IP, TV_PIN);
const { broadcast } = createWsServer(server);

app.use(createRouter(client, broadcast));
app.use(createConfigRouter(client));

app.use((err, _req, res, _next) => {
  const message = err.message || 'Sunucu hatasi';
  const isTimeout = message.includes('abort');
  res.status(isTimeout ? 504 : 500).json({
    error: isTimeout ? 'TV ile baglanti zaman asimina ugradi' : message,
  });
});

server.listen(PORT, HOST, () => {
  console.log(`TV Service: http://${HOST}:${PORT}`);
  console.log(`WebSocket:  ws://${HOST}:${PORT}/ws`);
  console.log(`TV IP: ${TV_IP}, PIN: ${TV_PIN}`);
});

module.exports = { app, client };
