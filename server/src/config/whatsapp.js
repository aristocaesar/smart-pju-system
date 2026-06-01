import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
} from "@whiskeysockets/baileys";

import pino from "pino";

import QRCode from "qrcode";
import fs from "fs";

import env from "./env.js";

let socket = null;
let isConnected = false;

export const initializeWhatsApp = async () => {
  const { state, saveCreds } = await useMultiFileAuthState(
    env.whatsapp.sessionPath
  );

  socket = makeWASocket({
    auth: state,

    logger: pino({
      level: "silent",
    }),

    printQRInTerminal: false,
  });

  socket.ev.on("creds.update", saveCreds);

  socket.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr && env.whatsapp.printQR) {
      console.log("[WHATSAPP] QR RECEIVED");

      /**
       * Generate PNG QR
       */
      await QRCode.toFile("./session/whatsapp-qr.png", qr);

      console.log("[WHATSAPP] QR saved to session/whatsapp-qr.png");
    }

    if (connection === "open") {
      console.log("[WHATSAPP] Connected");

      isConnected = true;

      /**
       * Remove QR after connected
       */
      if (fs.existsSync("./session/whatsapp-qr.png")) {
        fs.unlinkSync("./session/whatsapp-qr.png");
      }
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;

      console.log("[WHATSAPP] Disconnected");

      isConnected = false;

      if (shouldReconnect) {
        initializeWhatsApp();
      }
    }
  });

  return socket;
};

export const getWhatsAppStatus = () => {
  return isConnected;
};

export const getWhatsAppSocket = () => {
  if (!socket) {
    throw new Error("WhatsApp socket not initialized");
  }

  return socket;
};
