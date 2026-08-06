// @kicks/server — Express + Node entry point.
// Boots the process: connect to MongoDB, then start the HTTP server.
import { createApp } from './app.js';
import { connectToDatabase, disconnectFromDatabase } from './config/db.js';
import { env } from './config/env.js';

async function start(): Promise<void> {
  await connectToDatabase();
  console.log(`[db] connected to MongoDB (${env.nodeEnv})`);

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[server] listening on http://localhost:${env.port}`);
  });
}

// Close the connection cleanly on shutdown so Mongo doesn't hold the socket.
async function shutdown(signal: string): Promise<void> {
  console.log(`[server] received ${signal}, shutting down`);
  await disconnectFromDatabase();
  process.exit(0);
}

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void shutdown(signal);
  });
}

start().catch((error) => {
  console.error('[server] failed to start:', error);
  process.exit(1);
});
