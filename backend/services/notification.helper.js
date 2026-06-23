const pool = require('../config/database');
const notificationModel = require('../models/notification.model');

/**
 * Send in-app notification to a specific user
 */
async function notifyUser(userId, title, message) {
  try {
    if (!userId) return;
    await notificationModel.createNotification({
      user_id: userId,
      title,
      message
    });
  } catch (err) {
    console.error(`[NOTIFICATION_ERROR] Failed to notify user ${userId}:`, err);
  }
}

/**
 * Send in-app notification to all active OS Executives
 */
async function notifyOSExecutives(title, message) {
  try {
    const [executors] = await pool.query(
      "SELECT u.id FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = 'OS Executive' AND u.is_active = 1"
    );
    for (const ex of executors) {
      await notifyUser(ex.id, title, message);
    }
  } catch (err) {
    console.error('[NOTIFICATION_ERROR] Failed to notify OS Executives:', err);
  }
}

/**
 * Send in-app notification to all active Section Heads
 */
async function notifySectionHeads(title, message) {
  try {
    const [heads] = await pool.query(
      "SELECT u.id FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = 'Section Head' AND u.is_active = 1"
    );
    for (const h of heads) {
      await notifyUser(h.id, title, message);
    }
  } catch (err) {
    console.error('[NOTIFICATION_ERROR] Failed to notify Section Heads:', err);
  }
}

module.exports = {
  notifyUser,
  notifyOSExecutives,
  notifySectionHeads
};
