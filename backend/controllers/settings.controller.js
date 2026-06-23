const settingsModel = require('../models/settings.model');
const logger = require('../utils/logger');

const ALLOWED_NOTIFICATION_PREFERENCES = ['all', 'important', 'gatepass', 'approvals', 'none'];

async function getSettings(req, res, next) {
  try {
    const data = await settingsModel.getSettings(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    logger.error('getSettings failed: %o', err);
    next(err);
  }
}

async function saveSettings(req, res, next) {
  try {
    const { start_page, notification_preference, auto_refresh } = req.body;

    if (notification_preference && !ALLOWED_NOTIFICATION_PREFERENCES.includes(notification_preference)) {
      return res.status(400).json({
        success: false,
        message: `Invalid notification preference. Allowed values are: ${ALLOWED_NOTIFICATION_PREFERENCES.join(', ')}`
      });
    }

    await settingsModel.saveSettings(req.user.id, { start_page, notification_preference, auto_refresh });
    res.json({
      success: true,
      message: 'Settings updated successfully'
    });
  } catch (err) {
    logger.error('saveSettings failed: %o', err);
    next(err);
  }
}

async function getNotificationPreferences(req, res, next) {
  try {
    const pref = await settingsModel.getNotificationPreference(req.user.id);
    res.json({
      success: true,
      data: {
        notification_preference: pref
      }
    });
  } catch (err) {
    logger.error('getNotificationPreferences failed: %o', err);
    next(err);
  }
}

async function updateNotificationPreferences(req, res, next) {
  try {
    const { notification_preference } = req.body;

    if (!notification_preference || !ALLOWED_NOTIFICATION_PREFERENCES.includes(notification_preference)) {
      return res.status(400).json({
        success: false,
        message: `Invalid or missing notification preference. Allowed values are: ${ALLOWED_NOTIFICATION_PREFERENCES.join(', ')}`
      });
    }

    await settingsModel.saveNotificationPreference(req.user.id, notification_preference);
    res.json({
      success: true,
      message: 'Notification preferences updated successfully'
    });
  } catch (err) {
    logger.error('updateNotificationPreferences failed: %o', err);
    next(err);
  }
}

async function getDashboardPreferences(req, res, next) {
  try {
    const data = await settingsModel.getDashboardPreferences(req.user.id);
    res.json({ success: true, data });
  } catch (err) {
    logger.error('getDashboardPreferences failed: %o', err);
    next(err);
  }
}

async function updateDashboardPreferences(req, res, next) {
  try {
    const { start_page, auto_refresh } = req.body;
    await settingsModel.saveDashboardPreferences(req.user.id, { start_page, auto_refresh });
    res.json({
      success: true,
      message: 'Dashboard preferences updated successfully'
    });
  } catch (err) {
    logger.error('updateDashboardPreferences failed: %o', err);
    next(err);
  }
}

module.exports = {
  getSettings,
  saveSettings,
  getNotificationPreferences,
  updateNotificationPreferences,
  getDashboardPreferences,
  updateDashboardPreferences,
};
