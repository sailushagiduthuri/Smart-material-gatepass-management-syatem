const notificationModel = require('../models/notification.model');
const logger = require('../utils/logger');

async function listNotifications(req, res, next) {
  try {
    // If not Admin, filter notifications by req.user.id
    const userId = req.user.role === 'Admin' ? null : req.user.id;
    const notifications = await notificationModel.getNotifications(userId);
    
    // Format is_read as boolean
    const formatted = notifications.map(n => ({
      id: n.id,
      user_id: n.user_id,
      title: n.title,
      message: n.message,
      is_read: n.is_read === 1 || n.is_read === true,
      created_at: n.created_at
    }));
    
    res.json(formatted);
  } catch (err) {
    logger.error('listNotifications failed: %o', err);
    next(err);
  }
}

async function getNotification(req, res, next) {
  try {
    const notification = await notificationModel.getNotificationById(req.params.id);
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    
    // Check ownership
    if (req.user.role !== 'Admin' && notification.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Forbidden: access denied' });
    }
    
    res.json({
      id: notification.id,
      user_id: notification.user_id,
      title: notification.title,
      message: notification.message,
      is_read: notification.is_read === 1 || notification.is_read === true,
      created_at: notification.created_at
    });
  } catch (err) {
    logger.error('getNotification failed: %o', err);
    next(err);
  }
}

async function createNotification(req, res, next) {
  try {
    const { user_id, title, message } = req.body;
    if (!user_id || !title || !message) {
      return res.status(400).json({ success: false, message: 'user_id, title, and message are required' });
    }
    const notificationId = await notificationModel.createNotification({ user_id, title, message });
    res.status(201).json({ success: true, data: { id: notificationId, user_id, title, message } });
  } catch (err) {
    logger.error('createNotification failed: %o', err);
    next(err);
  }
}

async function markNotificationAsRead(req, res, next) {
  try {
    const updated = await notificationModel.markAsRead(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    logger.error('markNotificationAsRead failed: %o', err);
    next(err);
  }
}

async function deleteNotification(req, res, next) {
  try {
    const deleted = await notificationModel.deleteNotification(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }
    res.json({ success: true, message: 'Notification deleted successfully' });
  } catch (err) {
    logger.error('deleteNotification failed: %o', err);
    next(err);
  }
}

module.exports = {
  listNotifications,
  getNotification,
  createNotification,
  markNotificationAsRead,
  deleteNotification,
};
