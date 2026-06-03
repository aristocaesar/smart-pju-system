import redis from "../config/redis.js";

/**
 * =========================================
 * REDIS SERVICE
 * =========================================
 * Wrapper/helper Redis agar:
 * - reusable
 * - clean
 * - mudah maintenance
 * - tidak repetitive
 * =========================================
 */
class RedisService {
  /**
   * =========================================
   * SET JSON
   * =========================================
   * Simpan object JSON ke Redis.
   * =========================================
   */
  async set(key, value, ttl = null) {
    const payload = JSON.stringify(value);

    if (ttl) {
      return await redis.set(key, payload, {
        EX: ttl,
      });
    }

    return await redis.set(key, payload);
  }

  /**
   * =========================================
   * GET JSON
   * =========================================
   * Ambil dan parse JSON Redis.
   * =========================================
   */
  async get(key) {
    const data = await redis.get(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data);
  }

  /**
   * =========================================
   * DELETE KEY
   * =========================================
   */
  async del(key) {
    return await redis.del(key);
  }

  /**
   * =========================================
   * EXISTS
   * =========================================
   */
  async exists(key) {
    return await redis.exists(key);
  }

  /**
   * =========================================
   * SET TTL
   * =========================================
   */
  async expire(key, ttl) {
    return await redis.expire(key, ttl);
  }

  /**
   * =========================================
   * GET TTL
   * =========================================
   */
  async ttl(key) {
    return await redis.ttl(key);
  }

  /**
   * =========================================
   * PUSH COMMAND
   * =========================================
   * Simpan pending command device.
   * =========================================
   */
  async setCommand(nodeId, command) {
    const key = `command:${nodeId}`;

    return await this.set(key, command);
  }

  /**
   * =========================================
   * GET COMMAND
   * =========================================
   * Ambil command lalu hapus.
   * =========================================
   */
  async popCommand(nodeId) {
    const key = `command:${nodeId}`;

    const command = await this.get(key);

    if (!command) {
      return null;
    }

    await this.del(key);

    return command;
  }

  /**
   * =========================================
   * SET DEVICE STATE
   * =========================================
   */
  async setDeviceState(nodeId, payload, ttl) {
    const key = `device:${nodeId}`;

    return await this.set(key, payload, ttl);
  }

  /**
   * =========================================
   * GET DEVICE STATE
   * =========================================
   */
  async getDeviceState(nodeId) {
    const key = `device:${nodeId}`;

    return await this.get(key);
  }

  /**
   * =========================================
   * INCREMENT
   * =========================================
   */
  async increment(key) {
    return await redis.incr(key);
  }

  /**
   * =========================================
   * DELETE
   * =========================================
   */
  async delete(key) {
    return await redis.del(key);
  }
}

export default new RedisService();
