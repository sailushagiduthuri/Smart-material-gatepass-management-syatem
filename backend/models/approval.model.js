const pool = require('../config/database');

async function createApproval({ request_type, request_id, action_by, action_stage, action, comment }) {
  const [result] = await pool.execute(
    'INSERT INTO approvals (request_type, request_id, action_by, action_stage, action, comment) VALUES (?, ?, ?, ?, ?, ?)',
    [request_type, request_id, action_by, action_stage, action, comment]
  );
  return result.insertId;
}

async function getApprovalsByRequest(request_type, request_id) {
  const [rows] = await pool.execute(
    `SELECT a.*, u.full_name AS action_by_name, u.role_id, r.name AS role_name
     FROM approvals a
     JOIN users u ON a.action_by = u.id
     JOIN roles r ON u.role_id = r.id
     WHERE a.request_type = ? AND a.request_id = ?
     ORDER BY a.created_at ASC`,
    [request_type, request_id]
  );
  return rows;
}

module.exports = {
  createApproval,
  getApprovalsByRequest,
};
