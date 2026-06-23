const pool = require('../config/database');

async function createEmailLog({ to_address, subject, body, status, error_message }) {
  const [result] = await pool.execute(
    'INSERT INTO email_logs (to_address, subject, body, status, error_message) VALUES (?, ?, ?, ?, ?)',
    [to_address, subject, body, status, error_message]
  );
  return result.insertId;
}

async function getEmailLogs({ search, page = 1, limit = 10, status, startDate, endDate }) {
  // Ensure all parameters are properly typed
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const offsetNum = (pageNum - 1) * limitNum;
  
  // Build the queries
  let countSql = 'SELECT COUNT(*) AS total FROM email_logs WHERE 1=1';
  let sql = 'SELECT * FROM email_logs WHERE 1=1';
  const params = [];

  if (search) {
    const filter = ' AND (to_address LIKE ? OR subject LIKE ? OR body LIKE ?)';
    sql += filter;
    countSql += filter;
    params.push('%' + search + '%', '%' + search + '%', '%' + search + '%');
  }
  if (status) {
    const filter = ' AND status = ?';
    sql += filter;
    countSql += filter;
    params.push(status);
  }
  if (startDate) {
    const filter = ' AND created_at >= ?';
    sql += filter;
    countSql += filter;
    params.push(startDate);
  }
  if (endDate) {
    const filter = ' AND created_at <= ?';
    sql += filter;
    countSql += filter;
    params.push(endDate);
  }

  sql += ' ORDER BY created_at DESC LIMIT ' + limitNum + ' OFFSET ' + offsetNum;

  try {
    const [rows] = await pool.query(sql, params);
    const [countRows] = await pool.query(countSql, params);
    const total = countRows[0] ? countRows[0].total : 0;
    return { data: rows, total };
  } catch (err) {
    console.error('Error in getEmailLogs:', err, { sql, params });
    throw err;
  }
}

module.exports = {
  createEmailLog,
  getEmailLogs,
};
