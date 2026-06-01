import whatsappService from "../services/whatsapp.service.js";
import commandService from "../services/command.service.js";
import deviceUtils from "../utils/device.js";
import fs from "fs";
import COMMANDS from "../constants/commands.js";
import { getWhatsAppStatus } from "../config/whatsapp.js";

/**
 * =========================================
 * WHATSAPP CONTROLLER
 * =========================================
 * Controller untuk parsing command WhatsApp.
 * =========================================
 */
class WhatsAppController {
  /**
   * =========================================
   * QR PAGE
   * =========================================
   */
  async qr(req, res) {
    try {
      /**
       * =========================================
       * ALREADY CONNECTED
       * =========================================
       */
      if (getWhatsAppStatus()) {
        return res.status(200).send("WhatsApp already connected");
      }

      /**
       * =========================================
       * QR FILE NOT FOUND
       * =========================================
       */
      const qrPath = "./session/whatsapp-qr.png";

      if (!fs.existsSync(qrPath)) {
        return res.status(404).send("QR not available");
      }

      /**
       * =========================================
       * SEND QR IMAGE
       * =========================================
       */
      return res.sendFile("whatsapp-qr.png", {
        root: "./session",
      });
    } catch (error) {
      return res.status(500).json({
        success: false,

        message: error.message,
      });
    }
  }
  /**
   * =========================================
   * VALIDATE DEVICE
   * =========================================
   */
  async validateDevice(sender, message, nodeId) {
    if (!nodeId) {
      await whatsappService.sendMessage(sender, "*Node ID* wajib diisi.", {
        quoted: message,
      });

      return false;
    }

    if (!deviceUtils.isValidNode(nodeId)) {
      await whatsappService.sendMessage(
        sender,
        `Device *${nodeId}* tidak terdaftar.`,
        {
          quoted: message,
        }
      );

      return false;
    }

    return true;
  }
  /**
   * =========================================
   * HANDLE INCOMING MESSAGE
   * =========================================
   * Parsing command dari WhatsApp user.
   * =========================================
   */
  async handleIncomingMessage(message) {
    try {
      /**
       * Ambil text message
       */
      const text =
        message?.message?.conversation ||
        message?.message?.extendedTextMessage?.text ||
        "";

      if (!text) {
        return;
      }

      /**
       * Nomor pengirim
       */
      const sender = message.key.remoteJid;

      /**
       * Split command
       */
      const args = text.trim().split(" ");

      /**
       * =========================================
       * /status LPJU01
       * =========================================
       */
      if (args[0] === "/status") {
        const nodeId = args[1]?.toUpperCase();

        const valid = await this.validateDevice(sender, message, nodeId);
        if (!valid) {
          return;
        }

        if (!nodeId) {
          return await whatsappService.sendMessage(
            sender,
            "Format:\n/status LPJU01",
            {
              quoted: message,
            }
          );
        }

        const result = await commandService.requestStatus(nodeId);

        return await whatsappService.sendMessage(sender, result, {
          quoted: message,
        });
      }

      /**
       * =========================================
       * /on LPJU01 1
       * =========================================
       */
      if (args[0] === "/on") {
        const nodeId = args[1]?.toUpperCase();

        const valid = await this.validateDevice(sender, message, nodeId);

        if (!valid) {
          return;
        }

        await commandService.pushCommand(nodeId, {
          type: COMMANDS.STATE_ON,
          requested_by: sender,
        });

        const validation = await commandService.validateManualControl(nodeId);

        if (!validation.success) {
          return await whatsappService.sendMessage(sender, validation.message, {
            quoted: message,
          });
        }

        return await whatsappService.sendMessage(
          sender,
          `⚡Command *ON* berhasil dikirim ke ${nodeId}`,
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * /off LPJU01 1
       * =========================================
       */
      if (args[0] === "/off") {
        const nodeId = args[1]?.toUpperCase();

        const valid = await this.validateDevice(sender, message, nodeId);

        if (!valid) {
          return;
        }

        await commandService.pushCommand(nodeId, {
          type: COMMANDS.STATE_OFF,
          requested_by: sender,
        });

        const validation = await commandService.validateManualControl(nodeId);

        if (!validation.success) {
          return await whatsappService.sendMessage(sender, validation.message, {
            quoted: message,
          });
        }

        return await whatsappService.sendMessage(
          sender,
          `⚡ Command *OFF* berhasil dikirim ke ${nodeId}`,
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * /devices
       * =========================================
       */
      if (args[0] === "/devices") {
        const devices = deviceUtils.getDevices();

        return await whatsappService.sendMessage(
          sender,
          [
            "*REGISTERED DEVICES*",
            "",
            ...devices.map((item, index) => `${index + 1}. ${item}`),
          ].join("\n"),
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * /set_mode
       * =========================================
       * Example:
       * /set_mode LPJU01 MANUAL
       * /set_mode LPJU01 SCHEDULE
       * =========================================
       */
      if (args[0] === "/set_mode") {
        const nodeId = args[1]?.toUpperCase();

        const mode = args[2]?.toUpperCase();

        const valid = await this.validateDevice(sender, message, nodeId);

        if (!valid) {
          return;
        }

        /**
         * =========================================
         * VALIDATE MODE
         * =========================================
         */
        if (mode !== "MANUAL" && mode !== "SCHEDULE") {
          return await whatsappService.sendMessage(
            sender,
            [
              "⚠️ *Mode tidak valid.*",
              "",
              "Gunakan:",
              "/set_mode [NODE_ID] MANUAL|SCHEDULE",
            ].join("\n"),
            {
              quoted: message,
            }
          );
        }

        /**
         * =========================================
         * PUSH COMMAND
         * =========================================
         */
        await commandService.pushCommand(nodeId, {
          type: COMMANDS.SET_MODE,
          control_mode: mode,
          requested_by: sender,
        });

        return await whatsappService.sendMessage(
          sender,
          [`⚡ *${nodeId}*`, "", `Mode berhasil diubah ke ${mode}`].join("\n"),
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * /set_schedule
       * =========================================
       * Example:
       * /set_schedule LPJU01 --ON 17:00:00 --OFF 05:30:00
       * =========================================
       */
      if (args[0] === "/set_schedule") {
        const nodeId = args[1]?.toUpperCase();

        /**
         * =========================================
         * VALIDATE NODE & VALIDATE SCHEDULE CONTROL MODE
         * =========================================
         */
        const valid = await this.validateDevice(sender, message, nodeId);

        if (!valid) {
          return;
        }

        const validation = await commandService.validateScheduleControl(nodeId);

        if (!validation.success) {
          return await whatsappService.sendMessage(sender, validation.message, {
            quoted: message,
          });
        }

        /**
         * =========================================
         * PARSE ARGUMENTS
         * =========================================
         */
        const onIndex = args.indexOf("--ON");

        const offIndex = args.indexOf("--OFF");

        const onTime = onIndex !== -1 ? args[onIndex + 1] : null;

        const offTime = offIndex !== -1 ? args[offIndex + 1] : null;

        /**
         * =========================================
         * VALIDATE FORMAT
         * =========================================
         */
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/;

        if (
          !onTime ||
          !offTime ||
          !timeRegex.test(onTime) ||
          !timeRegex.test(offTime)
        ) {
          return await whatsappService.sendMessage(
            sender,
            [
              "⚠️ Format schedule tidak valid.",
              "",
              "Contoh:",
              "/set_schedule LPJU01 --ON 17:00:00 --OFF 05:30:00",
            ].join("\n"),
            {
              quoted: message,
            }
          );
        }

        /**
         * =========================================
         * PUSH COMMAND
         * =========================================
         */
        await commandService.pushCommand(nodeId, {
          type: COMMANDS.SET_SCHEDULE,
          on_time: onTime,
          off_time: offTime,
          requested_by: sender,
        });

        return await whatsappService.sendMessage(
          sender,
          [
            `⚡ *${nodeId}*`,
            "",
            "Schedule berhasil diperbarui.",
            "",
            `ON  : ${onTime}`,
            `OFF : ${offTime}`,
          ].join("\n"),
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * /restart
       * =========================================
       */
      if (args[0] === "/restart") {
        const nodeId = args[1]?.toUpperCase();

        /**
         * =========================================
         * VALIDATE NODE
         * =========================================
         */
        const valid = await this.validateDevice(sender, message, nodeId);

        if (!valid) {
          return;
        }

        const device = await commandService.getDeviceState(nodeId);

        if (!device) {
          return await whatsappService.sendMessage(
            sender,
            `⚠️ *${nodeId}* sedang offline.`,
            {
              quoted: message,
            }
          );
        }

        /**
         * =========================================
         * PUSH COMMAND
         * =========================================
         */
        await commandService.pushCommand(nodeId, {
          type: COMMANDS.RESTART_DEVICE,
          requested_by: sender,
        });

        return await whatsappService.sendMessage(
          sender,
          [`🔄 *${nodeId}*`, "", "Command restart berhasil dikirim."].join(
            "\n"
          ),
          {
            quoted: message,
          }
        );
      }

      /**
       * =========================================
       * UNKNOWN COMMAND
       * =========================================
       */
      return await whatsappService.sendMessage(
        sender,
        [
          "*Command tersedia:*",
          "",
          "/devices",
          "/status [NODE_ID]",
          "",
          "/set_mode [NODE_ID] SCHEDULE|MANUAL",
          "/set_schedule [NODE_ID] --ON [HH:MM:SS] --OFF [HH:MM:SS]",
          "",
          "/on [NODE_ID]",
          "/off [NODE_ID]",
          "",
          "/restart [NODE_ID]",
        ].join("\n"),
        {
          quoted: message,
        }
      );
    } catch (error) {
      console.error("[WHATSAPP_CONTROLLER]", error.message);
    }
  }
}

export default new WhatsAppController();
