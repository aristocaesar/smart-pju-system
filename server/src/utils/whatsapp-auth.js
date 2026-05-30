import env from "../config/env.js";

/**
 * =========================================
 * WHATSAPP AUTHORIZATION
 * =========================================
 * Validasi nomor WhatsApp yang diizinkan
 * menggunakan bot.
 * =========================================
 */

class WhatsAppAuth {
  /**
   * =========================================
   * NORMALIZE NUMBER
   * =========================================
   */
  normalize(jid = "") {
    /**
     * Ambil angka sebelum @
     */
    return jid.split("@")[0];
  }

  /**
   * =========================================
   * IS ALLOWED
   * =========================================
   */
  isAllowed(jid) {
    const number = this.normalize(jid);

    return env.whatsapp.allowedNumbers.includes(number);
  }
}

export default new WhatsAppAuth();
