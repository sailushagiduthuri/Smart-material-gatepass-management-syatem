const pool = require('../config/database');

async function getNotifications(userId = null) {
  let sql = 'SELECT * FROM notifications';
  const params = [];
  if (userId) {
    sql += ' WHERE user_id = ?';
    params.push(userId);
  }
  sql += ' ORDER BY created_at DESC';
  const [rows] = await pool.query(sql, params);
  return rows;
}

async function getNotificationById(id) {
  const [rows] = await pool.query('SELECT * FROM notifications WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function createNotification({ user_id, title, message }) {
  const [result] = await pool.query(
    'INSERT INTO notifications (user_id, title, message, is_read) VALUES (?, ?, ?, 0)',
    [user_id, title, message]
  );
  return result.insertId;
}

async function markAsRead(id) {
  const [result] = await pool.query('UPDATE notifications SET is_read = 1 WHERE id = ?', [id]);
  return result.affectedRows;
}

async function deleteNotification(id) {
  const [result] = await pool.query('DELETE FROM notifications WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getNotifications,
  getNotificationById,
  createNotification,
  markAsRead,
  deleteNotification,
};
