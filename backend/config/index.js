const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

console.log('[CONFIG_DEBUG] ENV_FILE_PATH:', path.resolve(__dirname, '../.env'));
console.log('[CONFIG_DEBUG] process.env.JWT_SECRET:', process.env.JWT_SECRET);
console.log('[CONFIG_DEBUG] process.env.PORT:', process.env.PORT);
console.log('[CONFIG_DEBUG] All env keys:', Object.keys(process.env).filter(k => k.includes('JWT') || k.includes('DB') || k.includes('PORT')));

module.exports = {
  app: {
    port: process.env.PORT || 4000,
    env: process.env.NODE_ENV || 'development',
    apiPrefix: '/api/v1',
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'bhel_hpvp_gatepass',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretjwtkey',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  email: {
    host: process.env.EMAIL_HOST || '',
    port: process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 587,
    user: process.env.EMAIL_USER || '',
    pass: process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD || '',
    from: process.env.EMAIL_FROM || 'BHEL HPVP <no-reply@example.com>',
  },
};
