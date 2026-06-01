import express from "express";
import whatsappController from "../controllers/whatsapp.controller.js";

const router = express.Router();

/**
 * =========================================
 * WHATSAPP ROUTES
 * =========================================
 */

/**
 * =========================================
 * HEALTH CHECK
 * =========================================
 */
router.get("/whatsapp/health", async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "WhatsApp service is running",
  });
});

router.get("/qr", whatsappController.qr);

export default router;
