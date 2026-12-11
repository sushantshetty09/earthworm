import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';

const SHUTDOWN_TIMEOUT_MS = 10000;

async function start() {
  await connectDB(env.MONGODB_URI);
  // Bind to all interfaces so Render's router can reach the process.
  const server = createApp().listen(env.PORT, '0.0.0.0', () => logger.info(`EARTHWORM API listening on 0.0.0.0:${env.PORT}`));

  // Graceful shutdown: stop accepting requests, finish in-flight ones, close the DB.
  const shutdown = (signal) => {
    logger.info(`${signal} received, shutting down`);
    const force = setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS);
    force.unref();
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => logger.error(`Unhandled rejection: ${reason?.stack || reason}`));

start().catch((err) => {
  logger.error(`Failed to start: ${err.message}`);
  process.exit(1);
});
