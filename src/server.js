const http = require('http');
const { app, attachSocket } = require('./app');
const env = require('./config/env');

const server = http.createServer(app);
attachSocket(server);

const PORT = env.PORT;
app.use("/api", require("./routes/test"));
server.listen(PORT, () => {
  console.log(`🚀 DisasterLink API running on port ${PORT}`);
  console.log(`📡 Environment: ${env.NODE_ENV}`);
  console.log(`🔌 WebSocket ready for real-time updates`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n⛔ Shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
