require('./config/env');
const http = require('http');
const mongoose = require('mongoose');
const app = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');
const expireOrdersJob = require('./jobs/expireOrders.job');
const snapshotStatsJob = require('./jobs/snapshotStats.job');
const { PORT } = require('./config/env');

const server = http.createServer(app);

const start = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
      logger.info(`Health check: http://localhost:${PORT}/health`);
    });

    expireOrdersJob.start();
    snapshotStatsJob.start();

    logger.info('Cron jobs started');
  } catch (err) {
    logger.error('Server startup failed:', err.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);

  server.close(async () => {
    try {
      expireOrdersJob.stop?.();
      snapshotStatsJob.stop?.();

      await mongoose.connection.close();
      logger.info('MongoDB connection closed');

      logger.info('HTTP server closed');
      process.exit(0);
    } catch (err) {
      logger.error('Shutdown error:', err.message);
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forcing shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err.message);
  process.exit(1);
});

start();