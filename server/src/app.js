import express from 'express';
import cors from 'cors';

import deviceRoutes from './routes/device.routes.js';
import whatsappRoutes from './routes/whatsapp.routes.js';

import logger from './utils/logger.js';
import response from './utils/response.js';

const app = express();

/**
 * =========================================
 * MIDDLEWARE
 * =========================================
 */

/**
 * Parse JSON body
 */
app.use(
  express.json({
    limit: '5mb',
  })
);

/**
 * Parse URL encoded body
 */
app.use(
  express.urlencoded({
    extended: true,
  })
);

/**
 * Enable CORS
 */
app.use(cors());

/**
 * =========================================
 * REQUEST LOGGER
 * =========================================
 */
app.use((req, res, next) => {
  logger.info({
    type: 'HTTP_REQUEST',

    method: req.method,

    url: req.originalUrl,

    ip: req.ip,
  });

  next();
});

/**
 * =========================================
 * ROUTES
 * =========================================
 */
app.use('/api', deviceRoutes);
app.use('/api', whatsappRoutes);

/**
 * =========================================
 * ROOT ENDPOINT
 * =========================================
 */
app.get('/', (req, res) => {
  return response.success(res, {
    app: 'LPJU-IOT',
    status: 'running',
  });
});

/**
 * =========================================
 * 404 HANDLER
 * =========================================
 */
app.use((req, res) => {
  return response.notFound(
    res,
    'Endpoint not found'
  );
});

/**
 * =========================================
 * GLOBAL ERROR HANDLER
 * =========================================
 */
app.use((error, req, res, next) => {
  logger.error({
    type: 'HTTP_ERROR',

    message: error.message,

    stack: error.stack,
  });

  return response.error(
    res,
    'Internal server error',
    500
  );
});

export default app;
