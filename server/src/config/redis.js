import { createClient } from 'redis';
import env from './env.js';

const redis = createClient({
  socket: {
    host: env.redis.host,
    port: env.redis.port,
  },

  password: env.redis.password || undefined,
  database: env.redis.db,
});

redis.on('connect', () => {
  console.log('[REDIS] Connected');
});

redis.on('error', (error) => {
  console.error('[REDIS] Error:', error.message);
});

await redis.connect();

export default redis;