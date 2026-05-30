import app from './app.js';

import env from './config/env.js';

import './config/redis.js';

import {
  initializeWhatsApp,
} from './config/whatsapp.js';

import whatsappHandler from './handlers/whatsapp.handler.js';

import logger from './utils/logger.js';

/**
 * =========================================
 * START SERVER
 * =========================================
 */

const startServer = async () => {
  try {
    /**
     * =========================================
     * INITIALIZE WHATSAPP
     * =========================================
     */
    await initializeWhatsApp();

    /**
     * =========================================
     * INITIALIZE WHATSAPP EVENT HANDLER
     * =========================================
     */
    whatsappHandler.initialize();

    /**
     * =========================================
     * START HTTP SERVER
     * =========================================
     */
    app.listen(env.app.port, () => {
      logger.info({
        type: 'SERVER_START',

        app: env.app.name,

        env: env.app.env,

        port: env.app.port,

        message:
          'Server started successfully',
      });
    });
  } catch (error) {
    logger.error({
      type: 'SERVER_START_ERROR',

      message: error.message,

      stack: error.stack,
    });

    process.exit(1);
  }
};

/**
 * =========================================
 * UNHANDLED ERROR
 * =========================================
 */
process.on(
  'unhandledRejection',
  (reason) => {
    logger.error({
      type: 'UNHANDLED_REJECTION',

      reason,
    });
  }
);

process.on(
  'uncaughtException',
  (error) => {
    logger.error({
      type: 'UNCAUGHT_EXCEPTION',

      message: error.message,

      stack: error.stack,
    });

    process.exit(1);
  }
);

/**
 * =========================================
 * BOOTSTRAP
 * =========================================
 */
startServer();