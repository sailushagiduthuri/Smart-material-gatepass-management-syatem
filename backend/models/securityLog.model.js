const pool = require('../config/database');

async function createSecurityLog(log) {
  const { gatepass_id, verified_by, action, remarks, attachment_path, load_quantity } = log;
  const [result] = await pool.execute(
    'INSERT INTO security_logs (gatepass_id, verified_by, action, remarks, attachment_path, load_quantity) VALUES (?, ?, ?, ?, ?, ?)',
    [gatepass_id, verified_by, action, remarks, attachment_path || null, load_quantity || null]
  );
  return result.insertId;
}

async function getSecurityLogs({ search, page = 1, limit = 10, entry, exit, gatepassId, officerId }) {
  // Ensure all parameters are properly typed
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const offsetNum = (pageNum - 1) * limitNum;
  
  // Build the query with explicit string concatenation for non-parameterized parts
  let sql = 'SELECT * FROM security_logs WHERE 1=1';
  const params = [];

  if (search) {
    sql += ' AND remarks LIKE ?';
    params.push('%' + search + '%');
  }
  if (typeof gatepassId !== 'undefined') {
    sql += ' AND gatepass_id = ?';
    params.push(parseInt(gatepassId));
  }
  if (officerId) {
    sql += ' AND verified_by = ?';
    params.push(parseInt(officerId));
  }
  if (entry) {
    sql += " AND action = 'entry'";
  }
  if (exit) {
    sql += " AND action = 'exit'";
  }

  sql += ' ORDER BY created_at DESC LIMIT ' + limitNum + ' OFFSET ' + offsetNum;

  // Use query() with explicit LIMIT/OFFSET in SQL string
  const queryForCount = sql.replace(' LIMIT ' + limitNum + ' OFFSET ' + offsetNum, '');
  
  try {
    const [rows] = await pool.query(sql);
    const [countRows] = await pool.query(queryForCount);
    const total = countRows.length || 0;
    return { data: rows, total };
  } catch (err) {
    console.error('Error in getSecurityLogs:', err, { sql, params });
    throw err;
  }
}

module.exports = {
  createSecurityLog,
  getSecurityLogs,
};
