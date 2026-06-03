import { getWhatsAppSocket } from "../config/whatsapp.js";
import formatter from "../utils/formatter.js";

import env from "../config/env.js";

/**
 * =========================================
 * WHATSAPP SERVICE
 * =========================================
 * Service untuk:
 * - kirim pesan WA
 * - format nomor WA
 * - helper komunikasi WA
 * =========================================
 */
class WhatsAppService {
  /**
   * =========================================
   * SEND TO ALL
   * =========================================
   */
  async sendToAll(message) {
    for (const jid of env.whatsapp.allowedNumbers) {
      await this.sendMessage(jid, message);
    }
  }
  /**
   * =========================================
   * FORMAT NUMBER
   * =========================================
   * Convert:
   * 08123456789
   * ->
   * 628123456789@s.whatsapp.net
   * =========================================
   */
  formatNumber(number) {
    if (!number) {
      throw new Error("WhatsApp number is required");
    }

    /**
     * Jika sudah format JID WhatsApp
     */
    if (number.includes("@")) {
      return number;
    }

    /**
     * Hapus non numeric
     */
    let cleaned = number.replace(/\D/g, "");

    /**
     * Convert 08 -> 628
     */
    if (cleaned.startsWith("0")) {
      cleaned = "62" + cleaned.substring(1);
    }

    return `${cleaned}@lid`;
  }

  /**
   * =========================================
   * SEND MESSAGE
   * =========================================
   * Kirim text message ke WhatsApp.
   * =========================================
   */
  async sendMessage(number, text, options = {}) {
    try {
      const sock = getWhatsAppSocket();

      const jid = this.formatNumber(number);

      await sock.sendMessage(
        jid,
        {
          text,
        },
        options
      );

      console.log(`[WHATSAPP] Message sent to ${jid}`);

      return true;
    } catch (error) {
      console.error("[WHATSAPP_SEND_MESSAGE]", error);

      return false;
    }
  }

  /**
   * =========================================
   * SEND DEVICE STATUS
   * =========================================
   * Helper kirim status device.
   * =========================================
   */
  async sendDeviceStatus(number, message) {
    return await this.sendMessage(number, message);
  }

  /**
   * =========================================
   * SEND COMMAND NOTIFICATION
   * =========================================
   * Helper notif command device.
   * =========================================
   */
  async sendCommandNotification(number, message) {
    return await this.sendMessage(number, message);
  }
}

export default new WhatsAppService();
