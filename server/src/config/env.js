import dotenv from "dotenv";

dotenv.config();

const env = {
  app: {
    name: process.env.APP_NAME || "LPJU-IOT",
    env: process.env.APP_ENV || "development",
    port: Number(process.env.APP_PORT || 3000),
  },

  redis: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: Number(process.env.REDIS_PORT || 6379),
    password: process.env.REDIS_PASSWORD || "",
    db: Number(process.env.REDIS_DB || 0),
  },

  whatsapp: {
    sessionPath: process.env.WA_SESSION_PATH || "./session/whatsapp",

    printQR: process.env.WA_PRINT_QR === "true",

    allowedNumbers:
      process.env.WA_ALLOWED_NUMBERS?.split(",").map((item) => item.trim()) ||
      [],
  },

  device: {
    stateTTL: Number(process.env.DEVICE_STATE_TTL || 90),
  },

  devices:
    process.env.DEVICES?.split(",").map((item) => item.trim().toUpperCase()) ||
    [],

  security: {
    apiKey: process.env.API_KEY || "",
  },

  logger: {
    level: process.env.LOG_LEVEL || "info",
  },
};

export default env;
