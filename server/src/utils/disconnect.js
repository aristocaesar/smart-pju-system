import fs from "fs";
import path from "path";

const SESSION_PATH = "./session/whatsapp";

try {
  /**
   * =========================================
   * REMOVE SESSION
   * =========================================
   */
  if (fs.existsSync(SESSION_PATH)) {
    fs.rmSync(path.resolve(SESSION_PATH), {
      recursive: true,
      force: true,
    });

    console.log("[WHATSAPP] Session deleted");
  } else {
    console.log("[WHATSAPP] Session not found");
  }

  process.exit(0);
} catch (error) {
  console.error(error);

  process.exit(1);
}
