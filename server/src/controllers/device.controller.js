import deviceService from '../services/device.service.js';
import response from '../utils/response.js';

/**
 * =========================================
 * DEVICE CONTROLLER
 * =========================================
 * Controller untuk komunikasi device ESP32.
 * =========================================
 */
class DeviceController {
  /**
   * =========================================
   * UPDATE DEVICE STATE
   * =========================================
   */
  async update(req, res) {
    try {
      const { nodeId } = req.params;

      const payload = req.body;

      await deviceService.updateDeviceState(
        nodeId,
        payload
      );

      const command =
        await deviceService.getPendingCommand(
          nodeId
        );

      return response.success(res, {
        success: true,
        command,
      });
    } catch (error) {
      console.error(
        '[DEVICE_CONTROLLER_UPDATE]',
        error.message
      );

      return response.error(
        res,
        'Internal server error',
        500
      );
    }
  }
}

export default new DeviceController();