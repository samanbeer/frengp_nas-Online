require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'nas-super-secret-key-change-in-production')) {
  console.warn('⚠️ VAROVÁNÍ: V produkci běží výchozí nebo chybějící SESSION_SECRET! Nastavte silný unikátní klíč v proměnných prostředí.');
}

module.exports = {
  PORT: parseInt(process.env.PORT, 10) || 5000,
  FTPS_HOST: process.env.FTPS_HOST || 'nas.frengp.cz',
  FTPS_PORT: parseInt(process.env.FTPS_PORT, 10) || 21,
  FTPS_USER: process.env.FTPS_USER || '',
  FTPS_REJECT_UNAUTHORIZED: process.env.FTPS_REJECT_UNAUTHORIZED === 'true',
  FTPS_MAX_CONNECTIONS: parseInt(process.env.FTPS_MAX_CONNECTIONS, 10) || 5,
  FTPS_MAX_DOWNLOAD_SLOTS: parseInt(process.env.FTPS_MAX_DOWNLOAD_SLOTS, 10) || 4,
  FTPS_DOWNLOAD_GRACE_MS: parseInt(process.env.FTPS_DOWNLOAD_GRACE_MS, 10) || 7000,
  FTPS_BROWSE_IDLE_MS: parseInt(process.env.FTPS_BROWSE_IDLE_MS, 10) || 20000,
  PRIORITY_MAX_PER_WEEK: parseInt(process.env.PRIORITY_MAX_PER_WEEK, 10) || 3,
  SESSION_SECRET: process.env.SESSION_SECRET || 'nas-super-secret-key-change-in-production',
  DEPLOY_SECRET: process.env.DEPLOY_SECRET || process.env.SESSION_SECRET || 'nas-super-secret-key-change-in-production',
  SESSION_TTL_MS: (parseInt(process.env.SESSION_TTL_HOURS, 10) || 24) * 60 * 60 * 1000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PRODUCTION: isProduction,
  LOGIN_PAUSED:
    process.env.LOGIN_PAUSED !== undefined ? process.env.LOGIN_PAUSED === 'true' : true,
  LOGIN_PAUSE_MESSAGE:
    process.env.LOGIN_PAUSE_MESSAGE ||
    'Server byl zabanovanej ze strany školy. Tudíž se server nedokáže dostat na NASku. Do týdne by to ale zas mělo jít a možná to bude zas i o něco rychlejší',
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
    : [],
};

