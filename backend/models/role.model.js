const pool = require('../config/database');

async function getRoles() {
  const [rows] = await pool.query('SELECT * FROM roles ORDER BY id ASC');
  return rows;
}

async function getRoleById(id) {
  const [rows] = await pool.query('SELECT * FROM roles WHERE id = ? LIMIT 1', [id]);
  return rows.length ? rows[0] : null;
}

async function createRole({ name, description }) {
  const [result] = await pool.query(
    'INSERT INTO roles (name, description) VALUES (?, ?)',
    [name, description ?? null]
  );
  return result.insertId;
}

async function updateRole(id, { name, description }) {
  const updates = [];
  const params = [];

  if (name !== undefined) {
    updates.push('name = ?');
    params.push(name);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description ?? null);
  }

  if (!updates.length) return null;

  const sql = `UPDATE roles SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  params.push(id);
  const [result] = await pool.query(sql, params);
  return result.affectedRows ? id : null;
}

async function deleteRole(id) {
  const [result] = await pool.query('DELETE FROM roles WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  getRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
};
