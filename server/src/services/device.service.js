import redis from "../config/redis.js";
import env from "../config/env.js";

import commandService from "./command.service.js";
import whatsappService from "./whatsapp.service.js";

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

    return data;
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
