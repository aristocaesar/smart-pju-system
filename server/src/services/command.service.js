import redis from "../config/redis.js";
import formatter from "../utils/formatter.js";

/**
 * =========================================
 * COMMAND SERVICE
 * =========================================
 * Service untuk:
 * - push command ke device
 * - ambil command device
 * - request latest status
 * =========================================
 */
class CommandService {
  /**
   * =========================================
   * REDIS KEY
   * =========================================
   */
  getCommandKey(nodeId) {
    return `command:${nodeId}`;
  }

  getDeviceKey(nodeId) {
    return `device:${nodeId}`;
  }

  /**
   * =========================================
   * VALIDATE MANUAL CONTROL
   * =========================================
   * Validasi apakah:
   * - device online
   * - mode MANUAL
   * =========================================
   */
  async validateManualControl(nodeId) {
    const device = await this.getDeviceState(nodeId);

    /**
     * =========================================
     * DEVICE OFFLINE
     * =========================================
     */
    if (!device) {
      return {
        success: false,
        message: [
          `⚠️ *${nodeId}*`,
          "",
          "Device offline atau belum pernah mengirim data.",
        ].join("\n"),
      };
    }

    /**
     * =========================================
     * MODE CHECK
     * =========================================
     */
    if (device.control_mode !== "MANUAL") {
      return {
        success: false,
        message: [
          `⚠️ *${nodeId}*`,
          "",
          "Device sedang dalam mode SCHEDULE.",
          "Silakan ubah ke mode MANUAL terlebih dahulu.",
        ].join("\n"),
      };
    }

    return {
      success: true,
      device,
    };
  }

  /**
   * =========================================
   * VALIDATE SCHEDULE CONTROL
   * =========================================
   * Validasi apakah:
   * - device online
   * - mode SCHEDULE
   * =========================================
   */
  async validateScheduleControl(nodeId) {
    const device = await this.getDeviceState(nodeId);

    /**
     * =========================================
     * DEVICE OFFLINE
     * =========================================
     */
    if (!device) {
      return {
        success: false,
        message: [
          `⚠️ *${nodeId}*`,
          "",
          "Device offline atau belum pernah mengirim data.",
        ].join("\n"),
      };
    }

    /**
     * =========================================
     * MODE CHECK
     * =========================================
     */
    if (device.control_mode !== "SCHEDULE") {
      return {
        success: false,
        message: [
          `⚠️ *${nodeId}*`,
          "",
          "Device sedang dalam mode MANUAL.",
          "Silakan ubah ke mode SCHEDULE terlebih dahulu.",
        ].join("\n"),
      };
    }

    return {
      success: true,
      device,
    };
  }

  /**
   * =========================================
   * PUSH COMMAND
   * =========================================
   * Simpan pending command ke Redis.
   *
   * Karena arsitektur kita hanya menggunakan:
   * - single pending command
   * - bukan queue multiple command
   *
   * maka command lama akan ditimpa.
   * =========================================
   */
  async pushCommand(nodeId, command) {
    const commandKey = this.getCommandKey(nodeId);

    const payload = {
      ...command,

      command_id: `CMD-${Date.now()}`,

      created_at: new Date().toISOString(),
    };

    await redis.set(commandKey, JSON.stringify(payload));

    return payload;
  }

  /**
   * =========================================
   * GET PENDING COMMAND
   * =========================================
   * Dipanggil saat ESP POST state.
   *
   * Jika command ada:
   * - return command
   * - hapus command dari Redis
   *
   * Jika tidak ada:
   * - return null
   * =========================================
   */
  async getPendingCommand(nodeId) {
    const commandKey = this.getCommandKey(nodeId);

    const command = await redis.get(commandKey);

    if (!command) {
      return null;
    }

    /**
     * Hapus command setelah diambil ESP
     */
    await redis.del(commandKey);

    return JSON.parse(command);
  }

  /**
   * =========================================
   * GET LATEST DEVICE STATE
   * =========================================
   * Ambil latest cached state dari Redis.
   * =========================================
   */
  async getDeviceState(nodeId) {
    const deviceKey = this.getDeviceKey(nodeId);

    const data = await redis.get(deviceKey);

    if (!data) {
      return null;
    }

    return JSON.parse(data);
  }

  /**
   * =========================================
   * REQUEST STATUS
   * =========================================
   * Ambil latest status dari Redis.
   *
   * Karena sistem kita:
   * - state selalu diupdate ESP
   * - Redis jadi source of truth
   *
   * maka WA cukup membaca Redis.
   * =========================================
   */
  async requestStatus(nodeId) {
    const device = await this.getDeviceState(nodeId);
    if (!device) {
      return [
        `⚠️ *${nodeId}*`,
        "",
        "Device offline atau belum pernah mengirim data.",
      ].join("\n");
    }
    return formatter.deviceStatus(device);
  }
}

export default new CommandService();
