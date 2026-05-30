import pino from 'pino';
import env from '../config/env.js';

/**
 * =========================================
 * LOGGER
 * =========================================
 * Centralized logger menggunakan Pino.
 *
 * Features:
 * - lightweight
 * - fast
 * - structured logging
 * - production ready
 * =========================================
 */

const logger = pino({
  level: env.logger.level,

  transport:
    env.app.env === 'development'
      ? {
          target: 'pino-pretty',

          options: {
            colorize: true,
            translateTime: 'HH:MM:ss',
            ignore: 'pid,hostname',
          },
        }
      : undefined,
});

export default logger;