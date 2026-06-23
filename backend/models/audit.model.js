const pool = require('../config/database');

async function createAudit({ user_id, event_type, event_description, entity_type, entity_id, ip_address, user_agent }) {
  const [result] = await pool.execute(
    'INSERT INTO audit_logs (user_id, event_type, event_description, entity_type, entity_id, ip_address, user_agent) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [user_id, event_type, event_description, entity_type, entity_id, ip_address, user_agent]
  );
  return result.insertId;
}

async function getAuditLogs({ search, page = 1, limit = 10, startDate, endDate, userId, activity }) {
  // Ensure all parameters are properly typed
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const offsetNum = (pageNum - 1) * limitNum;
  
  // Build the queries
  let countSql = 'SELECT COUNT(*) AS total FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id WHERE 1=1';
  let sql = 'SELECT a.*, a.event_type AS action, COALESCE(u.full_name, u.username) AS user_name FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id WHERE 1=1';
  const params = [];

  if (search) {
    const filter = ' AND (a.event_description LIKE ? OR a.event_type LIKE ? OR u.full_name LIKE ?)';
    sql += filter;
    countSql += filter;
    params.push('%' + search + '%', '%' + search + '%', '%' + search + '%');
  }
  if (userId) {
    const filter = ' AND a.user_id = ?';
    sql += filter;
    countSql += filter;
    params.push(parseInt(userId));
  }
  if (activity) {
    const filter = ' AND a.event_type = ?';
    sql += filter;
    countSql += filter;
    params.push(activity);
  }
  if (startDate) {
    const filter = ' AND a.created_at >= ?';
    sql += filter;
    countSql += filter;
    params.push(startDate);
  }
  if (endDate) {
    const filter = ' AND a.created_at <= ?';
    sql += filter;
    countSql += filter;
    params.push(endDate);
  }

  sql += ' ORDER BY a.created_at DESC LIMIT ' + limitNum + ' OFFSET ' + offsetNum;

  try {
    const [rows] = await pool.query(sql, params);
    const [countRows] = await pool.query(countSql, params);
    const total = countRows[0] ? countRows[0].total : 0;
    return { data: rows, total };
  } catch (err) {
    console.error('Error in getAuditLogs:', err, { sql, params });
    throw err;
  }
}

module.exports = {
  createAudit,
  getAuditLogs,
};

