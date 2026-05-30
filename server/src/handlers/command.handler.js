import COMMANDS from "../constants/commands.js";

import logger from "../utils/logger.js";

/**
 * =========================================
 * COMMAND HANDLER
 * =========================================
 * Helper untuk:
 * - validasi command
 * - parsing command
 * - formatting command payload
 * =========================================
 */

class CommandHandler {
  /**
   * =========================================
   * VALID COMMAND LIST
   * =========================================
   */
  validCommands = Object.values(COMMANDS);

  /**
   * =========================================
   * VALIDATE COMMAND
   * =========================================
   */
  isValidCommand(commandType) {
    return this.validCommands.includes(commandType);
  }

  /**
   * =========================================
   * BUILD COMMAND PAYLOAD
   * =========================================
   * Standardisasi payload command.
   * =========================================
   */
  buildCommand({ type, slave_id = null, payload = {} }) {
    if (!this.isValidCommand(type)) {
      throw new Error(`Invalid command: ${type}`);
    }

    return {
      command_id: `CMD-${Date.now()}`,

      type,

      slave_id,

      payload,

      created_at: new Date().toISOString(),
    };
  }

  /**
   * =========================================
   * PARSE COMMAND NAME
   * =========================================
   */
  parseCommandName(type) {
    switch (type) {
      case COMMANDS.GET_STATUS:
        return "GET STATUS";

      case COMMANDS.STATE_ON:
        return "STATE ON";

      case COMMANDS.STATE_OFF:
        return "STATE OFF";

      case COMMANDS.RESTART_DEVICE:
        return "RESTART DEVICE";

      default:
        return "UNKNOWN";
    }
  }

  /**
   * =========================================
   * LOG COMMAND
   * =========================================
   */
  logCommand(nodeId, command) {
    logger.info({
      type: "DEVICE_COMMAND",

      node_id: nodeId,

      command: this.parseCommandName(command.type),

      payload: command,
    });
  }

  /**
   * =========================================
   * BUILD SUCCESS RESPONSE
   * =========================================
   * Response helper untuk log/debug.
   * =========================================
   */
  buildSuccessResponse(command, extra = {}) {
    return {
      success: true,

      command_id: command.command_id,

      type: command.type,

      timestamp: Date.now(),

      ...extra,
    };
  }

  /**
   * =========================================
   * BUILD ERROR RESPONSE
   * =========================================
   */
  buildErrorResponse(message = "Command execution failed") {
    return {
      success: false,
      message,
      timestamp: Date.now(),
    };
  }
}

export default new CommandHandler();
