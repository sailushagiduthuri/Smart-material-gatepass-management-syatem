const pool = require('../config/database');

async function getRolePermissions() {
  const [rows] = await pool.query(`
    SELECT rp.id, r.name AS role, p.permission_name AS permission, rp.role_id, rp.permission_id
    FROM role_permissions rp
    JOIN roles r ON rp.role_id = r.id
    JOIN permissions p ON rp.permission_id = p.id
    ORDER BY rp.id ASC
  `);
  return rows;
}

async function getRolePermissionById(id) {
  const [rows] = await pool.query('SELECT * FROM role_permissions WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function assignPermissionToRole({ role_id, permission_id }) {
  // Check if link already exists
  const [existing] = await pool.query(
    'SELECT id FROM role_permissions WHERE role_id = ? AND permission_id = ? LIMIT 1',
    [role_id, permission_id]
  );
  if (existing.length) {
    return existing[0].id;
  }
  
  const [result] = await pool.query(
    'INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
    [role_id, permission_id]
  );
  return result.insertId;
}

async function removePermissionFromRole(id) {
  const [result] = await pool.query('DELETE FROM role_permissions WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getRolePermissions,
  getRolePermissionById,
  assignPermissionToRole,
  removePermissionFromRole,
};
