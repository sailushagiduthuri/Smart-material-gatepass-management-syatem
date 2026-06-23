const pool = require('../config/database');

async function getPermissions() {
  const [rows] = await pool.query('SELECT * FROM permissions ORDER BY id ASC');
  return rows;
}

async function getPermissionById(id) {
  const [rows] = await pool.query('SELECT * FROM permissions WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function createPermission({ permission_name, description }) {
  const [result] = await pool.query(
    'INSERT INTO permissions (permission_name, description) VALUES (?, ?)',
    [permission_name, description ?? null]
  );
  return result.insertId;
}

async function updatePermission(id, { permission_name, description }) {
  const updates = [];
  const params = [];

  if (permission_name !== undefined) {
    updates.push('permission_name = ?');
    params.push(permission_name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description ?? null);
  }

  if (!updates.length) return null;

  const sql = `UPDATE permissions SET ${updates.join(', ')} WHERE id = ?`;
  params.push(id);
  const [result] = await pool.query(sql, params);
  return result.affectedRows ? id : null;
}

async function deletePermission(id) {
  const [result] = await pool.query('DELETE FROM permissions WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getPermissions,
  getPermissionById,
  createPermission,
  updatePermission,
  deletePermission,
};
