/**
 * =========================================
 * FORMATTER UTILS
 * =========================================
 * Helper formatting data:
 * - device status
 * - uptime
 * - voltage/current/power
 * - WhatsApp message
 * =========================================
 */

class Formatter {
  /**
   * =========================================
   * FORMAT BOOLEAN STATE
   * =========================================
   */
  booleanState(value) {
    return value ? "ON" : "OFF";
  }

  /**
   * =========================================
   * FORMAT LAMP STATUS
   * =========================================
   */
  lampStatus(value) {
    return value ? "OK" : "ERR";
  }

  /**
   * =========================================
   * FORMAT VOLTAGE
   * =========================================
   */
  voltage(value) {
    if (value === undefined || value === null) {
      return "-";
    }

    return `${Number(value).toFixed(1)} V`;
  }

  /**
   * =========================================
   * FORMAT CURRENT
   * =========================================
   */
  current(value) {
    if (value === undefined || value === null) {
      return "-";
    }

    return `${Number(value).toFixed(2)} A`;
  }

  /**
   * =========================================
   * FORMAT POWER
   * =========================================
   */
  power(value) {
    if (value === undefined || value === null) {
      return "-";
    }

    return `${Number(value).toFixed(1)} W`;
  }

  /**
   * =========================================
   * FORMAT ENERGY
   * =========================================
   */
  energy(value) {
    if (value === undefined || value === null) {
      return "-";
    }

    return `${Number(value).toFixed(2)} kWh`;
  }

  /**
   * =========================================
   * FORMAT RSSI
   * =========================================
   */
  rssi(value) {
    if (value === undefined || value === null) {
      return "-";
    }

    return `${value} dBm`;
  }

  /**
   * =========================================
   * FORMAT UPTIME
   * =========================================
   * Convert detik menjadi:
   * 1d 2h 10m 5s
   * =========================================
   */
  uptime(seconds = 0) {
    seconds = Number(seconds);

    const days = Math.floor(seconds / 86400);

    const hours = Math.floor((seconds % 86400) / 3600);

    const minutes = Math.floor((seconds % 3600) / 60);

    const secs = seconds % 60;

    const parts = [];

    if (days) {
      parts.push(`${days}d`);
    }

    if (hours) {
      parts.push(`${hours}h`);
    }

    if (minutes) {
      parts.push(`${minutes}m`);
    }

    if (secs || parts.length === 0) {
      parts.push(`${secs}s`);
    }

    return parts.join(" ");
  }

  /**
   * =========================================
   * FORMAT DEVICE STATUS MESSAGE
   * =========================================
   * Format WhatsApp status output.
   * =========================================
   */
  deviceStatus(device) {
    if (!device) {
      return "Device tidak ditemukan.";
    }

    const lines = [];

    /**
     * =========================================
     * HEADER
     * =========================================
     */
    lines.push(`⚡ *${device.node_id}*`);

    lines.push("━━━━━━━━━━━━━━");

    /**
     * =========================================
     * GATEWAY
     * =========================================
     */
    lines.push("*# Gateway*");

    lines.push(`- State    : ${device.gateway_state ? "ON" : "OFF"}`);

    lines.push(`- RSSI     : ${this.rssi(device.wifi_rssi)}`);

    lines.push(`- Mode     : ${device.control_mode ?? "-"}`);

    if (device.control_mode == "SCHEDULE") {
      lines.push(`- ON Schedule  : ${device.on_schedule}`);
      lines.push(`- OFF Schedule : ${device.off_schedule}`);
    }

    lines.push(`- Uptime   : ${this.uptime(device.uptime)}`);

    lines.push(`- Heap     : ${device.free_heap ?? 0}`);

    lines.push("");

    /**
     * =========================================
     * ELECTRICAL
     * =========================================
     */
    lines.push("*# Electrical*");

    lines.push(`- Voltage  : ${this.voltage(device.voltage)}`);

    lines.push(`- Current  : ${this.current(device.current)}`);

    lines.push(`- Power    : ${this.power(device.power)}`);

    lines.push(`- Energy   : ${this.energy(device.energy)}`);

    lines.push("");

    /**
     * =========================================
     * RTC
     * =========================================
     */
    lines.push("*# RTC*");

    lines.push(`- Time     : ${device.rtc_time ?? "-"}`);

    lines.push("");

    /**
     * =========================================
     * GPS
     * =========================================
     */
    lines.push("*# Location*");

    lines.push(`- Satellites   : ${device.gps_satellites ?? 0}`);
    lines.push(`- HDOP   : ${device.gps_hdop ?? 0}`);

    if (device.latitude && device.longitude) {
      lines.push(
        `https://maps.google.com/?q=${device.latitude},${device.longitude}`
      );
    } else {
      lines.push("Location tidak tersedia");
    }

    lines.push("");

    /**
     * =========================================
     * SLAVES
     * =========================================
     */
    lines.push("*# Slaves*");

    const slaves = device.slaves || [];

    if (!slaves.length) {
      lines.push("- Tidak ada slave");
    }

    for (const slave of slaves) {
      /**
       * =========================================
       * ISSUE ANALYZER
       * =========================================
       */
      const issues = [];

      /**
       * Gateway mismatch
       */
      if (device.gateway_state !== slave.state) {
        issues.push("Slave tidak sesuai dengan gateway");
      }

      /**
       * Lamp error
       */
      if (!slave.lamp_ok) {
        issues.push("Lampu terdeteksi bermasalah");
      }

      /**
       * =========================================
       * SLAVE HEADER
       * =========================================
       */
      lines.push("");

      if (issues.length) {
        lines.push(`⚠️ SLAVE ${slave.slave_id}`);
      } else {
        lines.push(`SLAVE ${slave.slave_id}`);
      }

      /**
       * =========================================
       * SLAVE STATUS
       * =========================================
       */
      lines.push(`- State    : ${slave.state ? "ON" : "OFF"}`);

      lines.push(`- Lamp     : ${slave.lamp_ok ? "OK" : "ERROR"}`);

      /**
       * =========================================
       * ISSUES
       * =========================================
       */
      for (const issue of issues) {
        lines.push(`_* ${issue}_`);
      }
    }
    lines.push("━━━━━━━━━━━━━━");

    return lines.join("\n");
  }
}

export default new Formatter();
