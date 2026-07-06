const http = require('node:http');

// Render's free tier only stays awake while it receives HTTP traffic, and only
// recognizes the process as a "web service" if something is listening on PORT.
// UptimeRobot pings this endpoint every few minutes to keep the bot from sleeping.
function startKeepAliveServer(port = process.env.PORT || 3000) {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('ok');
  });

  server.listen(port, () => {
    console.log(`Keep-alive server listening on port ${port}`);
  });

  return server;
}

module.exports = { startKeepAliveServer };
