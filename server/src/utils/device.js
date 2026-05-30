import env from "../config/env.js";

/**
 * =========================================
 * DEVICE UTILS
 * =========================================
 */

class DeviceUtils {
  /**
   * =========================================
   * VALIDATE NODE ID
   * =========================================
   */
  isValidNode(nodeId) {
    if (!nodeId) {
      return false;
    }

    return env.devices.includes(nodeId.toUpperCase());
  }

  /**
   * =========================================
   * GET ALL DEVICES
   * =========================================
   */
  getDevices() {
    return env.devices;
  }
}

export default new DeviceUtils();
