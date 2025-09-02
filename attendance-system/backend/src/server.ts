import 'reflect-metadata';
import App from './app';
import prisma from './prisma';
import config from './config';
import { logger } from './utils/logger';

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  logger.error(`Uncaught Exception: ${error.message}`, { stack: error.stack });
  process.exit(1);
});

// Initialize the application
const app = new App();
const server = app.app;

// Start the server
const port = config.port;
const serverInstance = server.listen(port, async () => {
  logger.info(`Server is running on port ${port}`);
  
  // Test database connection
  try {
    await prisma.$connect();
    logger.info('Database connection has been established successfully.');
  } catch (error) {
    logger.error('Unable to connect to the database:', error);
    process.exit(1);
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error | any, promise: Promise<any>) => {
  logger.error(`Unhandled Rejection at: ${promise}, reason: ${reason}`);
  // Close server & exit process
  serverInstance.close(() => {
    process.exit(1);
  });
});

// Handle SIGTERM
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully');
  serverInstance.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

export default server;
