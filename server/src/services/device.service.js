import redis from "../config/redis.js";
import env from "../config/env.js";

import redisService from "./redis.service.js";
import commandService from "./command.service.js";
import whatsappService from "./whatsapp.service.js";
import formatter from "../utils/formatter.js";

/**
 * =========================================
 * DEVICE SERVICE
 * =========================================
 * Service utama device lifecycle.
 * =========================================
 */
class DeviceService {
  /**
   * =========================================
   * REDIS KEY
   * =========================================
   */
  getDeviceKey(nodeId) {
    return `device:${nodeId}`;
  }

  /**
   * =========================================
   * UPDATE DEVICE STATE
   * =========================================
   * Simpan latest state device ke Redis.
   *
   * Redis menjadi source of truth.
   * =========================================
   */
  async updateDeviceState(nodeId, payload) {
    const deviceKey = this.getDeviceKey(nodeId);

    /**
     * Tambahkan metadata server
     */
    const data = {
      ...payload,

      node_id: nodeId,

      server_timestamp: Date.now(),

      updated_at: new Date().toISOString(),
    };

    /**
     * Simpan latest state
     */
    await redis.set(deviceKey, JSON.stringify(data), {
      EX: env.device.stateTTL,
    });

    /**
     * =========================================
     * CHECK SLAVE MISMATCH
     * =========================================
     */
    await this.checkSlaveMismatch(payload);

    return data;
  }

  /**
   * =========================================
   * CHECK SLAVE MISMATCH
   * =========================================
   */
  async checkSlaveMismatch(device) {
    const nodeId = device.node_id;

    const gatewayState = device.gateway_state;

    const slaves = device.slaves || [];

    /**
     * =========================================
     * LOOP SLAVES
     * =========================================
     */
    for (const slave of slaves) {
      const slaveId = slave.slave_id;

      /**
       * =========================================
       * MATCH CONDITION
       * =========================================
       */
      const isMismatch = gatewayState !== slave.lamp_ok;

      const counterKey = `fault:${nodeId}:slave:${slaveId}`;

      const notifiedKey = `fault_notified:${nodeId}:slave:${slaveId}`;

      /**
       * =========================================
       * MISMATCH
       * =========================================
       */
      if (isMismatch) {
        /**
         * Increment counter
         */
        const count = await redisService.increment(counterKey);

        /**
         * TTL 1 hour
         */
        await redisService.expire(counterKey, 3600);

        /**
         * Already notified?
         */
        const notified = await redisService.get(notifiedKey);

        /**
         * =========================================
         * SEND ALERT
         * =========================================
         */
        if (count >= 3 && !notified) {
          /**
           * Save notified state
           */
          await redisService.set(notifiedKey, "1", 3600);

          /**
           * SEND WA NOTIFICATION
           */
          await whatsappService.sendToAll(
            [
              `⚠️ *INFORMATION DEVICE ERROR*`,
              "",
              formatter.deviceStatus(device),
            ].join("\n")
          );
        }

        continue;
      }

      /**
       * =========================================
       * RECOVERY
       * =========================================
       */

      const notified = await redisService.get(notifiedKey);

      /**
       * Previously error?
       */
      if (notified) {
        /**
         * Send recovery
         */
        await whatsappService.sendToAll(
          [
            `✅ *INFORMATION DEVICE RECOVERY*`,
            "",
            formatter.deviceStatus(device),
          ].join("\n")
        );
      }

      /**
       * Reset state
       */
      await redisService.delete(counterKey);

      await redisService.delete(notifiedKey);
    }
  }

  /**
   * =========================================
   * GET PENDING COMMAND
   * =========================================
   * Ambil pending command device.
   * =========================================
   */
  async getPendingCommand(nodeId) {
    return await commandService.getPendingCommand(nodeId);
  }

  /**
   * =========================================
   * HANDLE COMMAND RESPONSE
   * =========================================
   */
  async handleCommandResponse(nodeId, payload, command) {
    if (!command) {
      return;
    }

    if (!command.requested_by) {
      return;
    }

    let message = null;

    /**
     * =========================================
     * STATE ON
     * =========================================
     */
    if (command.type === "STATE_ON") {
      message = [`Device ${nodeId}`, "", " berhasil dinyalakan."].join("\n");
    }

    /**
     * =========================================
     * STATE OFF
     * =========================================
     */
    if (command.type === "STATE_OFF") {
      message = [`Device ${nodeId}`, "", " berhasil dimatikan."].join("\n");
    }

    if (!message) {
      return;
    }

    /**
     * =========================================
     * RESTART DEVICE
     * =========================================
     */
    if (command.type === "RESTART_DEVICE") {
      message = [`🔄 *${nodeId}*`, "", "Device berhasil direstart."].join("\n");
    }

    /**
     * =========================================
     * SEND RESPONSE TO REQUESTER
     * =========================================
     */
    await whatsappService.sendMessage(command.requested_by, message);
  }
}

export default new DeviceService();
