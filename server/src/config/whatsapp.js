import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
} from '@whiskeysockets/baileys';

import pino from 'pino';
import QRCode from 'qrcode-terminal';

import env from './env.js';

let socket = null;

export const initializeWhatsApp = async () => {
  const { state, saveCreds } =
    await useMultiFileAuthState(
      env.whatsapp.sessionPath
    );

  socket = makeWASocket({
    auth: state,

    logger: pino({
      level: 'silent',
    }),

    printQRInTerminal: false,
  });

  socket.ev.on('creds.update', saveCreds);

  socket.ev.on('connection.update', (update) => {
    const {
      connection,
      lastDisconnect,
      qr,
    } = update;

    if (qr && env.whatsapp.printQR) {
      console.log('\n[WHATSAPP] Scan QR Code:\n');

      QRCode.generate(qr, {
        small: true,
      });
    }

    if (connection === 'open') {
      console.log('[WHATSAPP] Connected');
    }

    if (connection === 'close') {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !==
        DisconnectReason.loggedOut;

      console.log(
        '[WHATSAPP] Disconnected'
      );

      if (shouldReconnect) {
        initializeWhatsApp();
      }
    }
  });

  return socket;
};

export const getWhatsAppSocket = () => {
  if (!socket) {
    throw new Error(
      'WhatsApp socket not initialized'
    );
  }

  return socket;
};