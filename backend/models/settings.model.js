const pool = require('../config/database');

const DEFAULT_SETTINGS = {
  start_page: 'dashboard',
  notification_preference: 'all',
  auto_refresh: 1, // Store as tinyint/boolean
};

async function getSettings(userId) {
  const [rows] = await pool.query('SELECT * FROM user_settings WHERE user_id = ? LIMIT 1', [userId]);
  if (rows.length) {
    return {
      start_page: rows[0].start_page,
      notification_preference: rows[0].notification_preference,
      auto_refresh: rows[0].auto_refresh === 1 || rows[0].auto_refresh === true,
    };
  }

  // Create default settings row if none exists
  await pool.query(
    'INSERT IGNORE INTO user_settings (user_id, start_page, notification_preference, auto_refresh) VALUES (?, ?, ?, ?)',
    [userId, DEFAULT_SETTINGS.start_page, DEFAULT_SETTINGS.notification_preference, DEFAULT_SETTINGS.auto_refresh]
  );

  return {
    start_page: DEFAULT_SETTINGS.start_page,
    notification_preference: DEFAULT_SETTINGS.notification_preference,
    auto_refresh: DEFAULT_SETTINGS.auto_refresh === 1,
  };
}

async function saveSettings(userId, { start_page, notification_preference, auto_refresh }) {
  const finalAutoRefresh = auto_refresh === true || auto_refresh === 1 ? 1 : 0;
  await pool.query(
    `INSERT INTO user_settings (user_id, start_page, notification_preference, auto_refresh) 
     VALUES (?, ?, ?, ?) 
     ON DUPLICATE KEY UPDATE 
       start_page = VALUES(start_page), 
       notification_preference = VALUES(notification_preference), 
       auto_refresh = VALUES(auto_refresh)`,
    [userId, start_page ?? 'dashboard', notification_preference ?? 'all', finalAutoRefresh]
  );
  return true;
}

async function getNotificationPreference(userId) {
  const settings = await getSettings(userId);
  return settings.notification_preference;
}

async function saveNotificationPreference(userId, preference) {
  await pool.query(
    `INSERT INTO user_settings (user_id, notification_preference) 
     VALUES (?, ?) 
     ON DUPLICATE KEY UPDATE 
       notification_preference = VALUES(notification_preference)`,
    [userId, preference]
  );
  return true;
}

async function getDashboardPreferences(userId) {
  const settings = await getSettings(userId);
  return {
    start_page: settings.start_page,
    auto_refresh: settings.auto_refresh,
  };
}

async function saveDashboardPreferences(userId, { start_page, auto_refresh }) {
  const finalAutoRefresh = auto_refresh === true || auto_refresh === 1 ? 1 : 0;
  await pool.query(
    `INSERT INTO user_settings (user_id, start_page, auto_refresh) 
     VALUES (?, ?, ?) 
     ON DUPLICATE KEY UPDATE 
       start_page = VALUES(start_page), 
       auto_refresh = VALUES(auto_refresh)`,
    [userId, start_page ?? 'dashboard', finalAutoRefresh]
  );
  return true;
}

module.exports = {
  getSettings,
  saveSettings,
  getNotificationPreference,
  saveNotificationPreference,
  getDashboardPreferences,
  saveDashboardPreferences,
};
