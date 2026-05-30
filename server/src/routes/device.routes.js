import express from 'express';

import deviceController from '../controllers/device.controller.js';

import response from '../utils/response.js';

import env from '../config/env.js';

const router = express.Router();

/**
 * =========================================
 * API KEY MIDDLEWARE
 * =========================================
 * Validasi request dari ESP device.
 * =========================================
 */
router.use((req, res, next) => {
  const apiKey =
    req.headers['x-api-key'];

  if (!apiKey) {
    return response.unauthorized(
      res,
      'API key is required'
    );
  }

  if (
    apiKey !== env.security.apiKey
  ) {
    return response.unauthorized(
      res,
      'Invalid API key'
    );
  }

  next();
});

/**
 * =========================================
 * DEVICE UPDATE ENDPOINT
 * =========================================
 * Endpoint utama komunikasi ESP32.
 *
 * Flow:
 * - ESP POST latest state
 * - Server update Redis
 * - Server return pending command
 * =========================================
 */
router.post(
  '/device/:nodeId',
  deviceController.update
);

export default router;