import express from 'express';

const router = express.Router();

/**
 * =========================================
 * WHATSAPP ROUTES
 * =========================================
 * Saat ini Baileys menggunakan event-driven,
 * jadi endpoint HTTP belum diperlukan.
 *
 * File ini disiapkan untuk future usage:
 * - webhook
 * - external trigger
 * - dashboard integration
 * - REST send message
 * =========================================
 */

/**
 * =========================================
 * HEALTH CHECK
 * =========================================
 */
router.get('/whatsapp/health', async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'WhatsApp service is running',
  });
});

export default router;