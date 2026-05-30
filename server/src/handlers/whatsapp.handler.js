import { getWhatsAppSocket } from "../config/whatsapp.js";

import whatsappController from "../controllers/whatsapp.controller.js";
import whatsappAuth from "../utils/whatsapp-auth.js";

import logger from "../utils/logger.js";

/**
 * =========================================
 * WHATSAPP HANDLER
 * =========================================
 * Handle semua incoming event WhatsApp.
 * =========================================
 */

class WhatsAppHandler {
  /**
   * =========================================
   * INITIALIZE EVENT LISTENER
   * =========================================
   */
  initialize() {
    const sock = getWhatsAppSocket();

    /**
     * =========================================
     * MESSAGE EVENT
     * =========================================
     */
    sock.ev.on("messages.upsert", async ({ messages, type }) => {
      try {
        /**
         * Ignore selain notify
         */
        if (type !== "notify") {
          return;
        }

        /**
         * Ambil first message
         */
        const message = messages[0];

        if (!message) {
          return;
        }

        /**
         * Ignore status broadcast
         */
        if (message.key.remoteJid === "status@broadcast") {
          return;
        }

        /**
         * Ignore message dari bot sendiri
         */
        if (message.key.fromMe) {
          return;
        }

        /**
         * =========================================
         * WHATSAPP AUTHORIZATION
         * =========================================
         */
        if (!whatsappAuth.isAllowed(message.key.remoteJid)) {
          logger.warn({
            type: "WHATSAPP_UNAUTHORIZED",

            from: message.key.remoteJid,
          });

          return;
        }

        /**
         * Ambil isi pesan
         */
        const text =
          message?.message?.conversation ||
          message?.message?.extendedTextMessage?.text ||
          "";

        /**
         * Logging incoming message
         */
        logger.info({
          type: "WHATSAPP_INCOMING_MESSAGE",

          from: message.key.remoteJid,

          message: text,
        });

        /**
         * Forward ke controller
         */
        await whatsappController.handleIncomingMessage(message);
      } catch (error) {
        logger.error({
          type: "WHATSAPP_HANDLER_ERROR",

          message: error.message,
        });
      }
    });

    logger.info({
      type: "WHATSAPP_HANDLER",
      message: "WhatsApp event listener initialized",
    });
  }
}

export default new WhatsAppHandler();
