const pool = require('../config/database');

// Detect schema differences once and reuse mapping
let schemaMap = null;

async function detectSchema() {
  if (schemaMap) return schemaMap;
  const [cols] = await pool.query("SHOW COLUMNS FROM users");
  const names = cols.map((c) => c.Field);
  schemaMap = {
    idCol: names.includes('id') ? 'id' : names.includes('user_id') ? 'user_id' : null,
    usernameCol: names.includes('username') ? 'username' : null,
    emailCol: names.includes('email') ? 'email' : null,
    passwordHashCol: names.includes('password_hash') ? 'password_hash' : names.includes('password') ? 'password' : null,
    fullNameCol: names.includes('full_name') ? 'full_name' : names.includes('fullName') ? 'fullName' : null,
    roleIdCol: names.includes('role_id') ? 'role_id' : null,
    vendorIdCol: names.includes('vendor_id') ? 'vendor_id' : null,
    isActiveCol: names.includes('is_active') ? 'is_active' : null,
  };

  // detect roles table columns for join
  try {
    const [roleCols] = await pool.query('DESCRIBE roles');
    const roleNames = roleCols.map((c) => c.Field);
    schemaMap.roles = {
      idCol: roleNames.includes('id') ? 'id' : roleNames.includes('role_id') ? 'role_id' : null,
      nameCol: roleNames.includes('name') ? 'name' : roleNames.includes('role_name') ? 'role_name' : roleNames.includes('role') ? 'role' : null,
    };
  } catch (e) {
    schemaMap.roles = { idCol: null, nameCol: null };
  }

  return schemaMap;
}

function normalizeRow(row) {
  if (!row) return null;
  return {
    id: row.id || row.user_id || null,
    username: row.username || row.email || null,
    email: row.email || null,
    password_hash: row.password_hash || row.password || null,
    full_name: row.full_name || row.fullName || null,
    role_id: row.role_id || null,
    role_name: row.role_name || row.role || null,
    role: row.role_name || row.role || null,
    vendor_id: row.vendor_id || null,
    vendor_name: row.vendor_name || null,
    is_active: typeof row.is_active !== 'undefined' ? row.is_active : 1,
    status: (typeof row.is_active !== 'undefined' ? row.is_active : 1) === 1 ? 'active' : 'inactive',
    phone: row.phone || null,
    department: row.department || null,
    two_factor_enabled: row.two_factor_enabled === 1 || row.two_factor_enabled === true ? 1 : 0,
  };
}

async function findByUsername(username) {
  const map = await detectSchema();
  const joinRoles = map.roleIdCol && map.roles && map.roles.idCol && map.roles.nameCol;

  let sql = 'SELECT u.*';
  if (joinRoles) sql += `, r.${map.roles.nameCol} as role_name`;
  sql += ' FROM users u';
  if (joinRoles) sql += ' JOIN roles r ON u.' + map.roleIdCol + ' = r.' + map.roles.idCol;
  sql += ' WHERE ';
  if (map.usernameCol) {
    sql += `u.${map.usernameCol} = ? OR `;
  }
  sql += `u.${map.emailCol} = ? LIMIT 1`;

  const params = map.usernameCol ? [username, username] : [username];
  const [rows] = await pool.query(sql, params);
  return rows.length ? normalizeRow(rows[0]) : null;
}

async function findById(id) {
  const map = await detectSchema();
  const joinRoles = map.roleIdCol && map.roles && map.roles.idCol && map.roles.nameCol;

  let sql = 'SELECT u.*';
  if (joinRoles) sql += `, r.${map.roles.nameCol} as role_name`;
  sql += ' FROM users u';
  if (joinRoles) sql += ' JOIN roles r ON u.' + map.roleIdCol + ' = r.' + map.roles.idCol;
  const idCol = map.idCol || 'id';
  sql += ` WHERE u.${idCol} = ? LIMIT 1`;
  const [rows] = await pool.query(sql, [id]);
  return rows.length ? normalizeRow(rows[0]) : null;
}

async function createUser({ role_id, vendor_id, username, email, password_hash, full_name, phone, is_active = 1 }) {
  const map = await detectSchema();
  // prefer existing columns
  const cols = [];
  const vals = [];
  if (map.roleIdCol) {
    cols.push(map.roleIdCol);
    vals.push(role_id);
  }
  if (map.vendorIdCol) {
    cols.push(map.vendorIdCol);
    vals.push(vendor_id);
  }
  if (map.usernameCol) {
    cols.push(map.usernameCol);
    vals.push(username);
  }
  if (map.fullNameCol) {
    cols.push(map.fullNameCol);
    vals.push(full_name);
  }
  if (map.emailCol) {
    cols.push(map.emailCol);
    vals.push(email);
  }
  if (map.passwordHashCol) {
    cols.push(map.passwordHashCol);
    vals.push(password_hash);
  }
  if (map.isActiveCol) {
    cols.push(map.isActiveCol);
    vals.push(is_active);
  }

  const placeholders = cols.map(() => '?').join(', ');
  const sql = `INSERT INTO users (${cols.join(', ')}) VALUES (${placeholders})`;
  const [result] = await pool.query(sql, vals);
  return result.insertId;
}

async function getUsers({ page = 1, limit = 10, search = '' } = {}) {
  const pageNumber = Number(page) || 1;
  const limitNumber = Number(limit) || 10;
  const offset = (pageNumber - 1) * limitNumber;
  const filters = [];
  let whereClause = 'WHERE 1=1';

  if (search) {
    filters.push(`%${search}%`, `%${search}%`, `%${search}%`);
    whereClause += ' AND (u.username LIKE ? OR u.email LIKE ? OR u.full_name LIKE ?)';
  }

  const sql = `SELECT SQL_CALC_FOUND_ROWS u.*, r.name as role_name, v.name as vendor_name 
               FROM users u 
               JOIN roles r ON u.role_id = r.id 
               LEFT JOIN vendors v ON u.vendor_id = v.id 
               ${whereClause} 
               ORDER BY u.created_at DESC 
               LIMIT ${limitNumber} OFFSET ${offset}`;
               
  const [rows] = await pool.query(sql, filters);
  const [countRows] = await pool.query('SELECT FOUND_ROWS() AS total');
  const total = countRows[0]?.total || 0;
  return { data: rows.map(normalizeRow), total };
}

async function updateUser(id, { username, email, full_name, role_id, vendor_id, is_active, phone, department, two_factor_enabled }) {
  const updates = [];
  const params = [];

  if (username !== undefined) { updates.push('username = ?'); params.push(username); }
  if (email !== undefined) { updates.push('email = ?'); params.push(email); }
  if (full_name !== undefined) { updates.push('full_name = ?'); params.push(full_name); }
  if (role_id !== undefined) { updates.push('role_id = ?'); params.push(role_id); }
  if (vendor_id !== undefined) { updates.push('vendor_id = ?'); params.push(vendor_id); }
  if (is_active !== undefined) { updates.push('is_active = ?'); params.push(is_active); }
  if (phone !== undefined) { updates.push('phone = ?'); params.push(phone); }
  if (department !== undefined) { updates.push('department = ?'); params.push(department); }
  if (two_factor_enabled !== undefined) { updates.push('two_factor_enabled = ?'); params.push(two_factor_enabled); }

  if (!updates.length) return null;

  const sql = `UPDATE users SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  params.push(id);
  const [result] = await pool.query(sql, params);
  return result.affectedRows ? id : null;
}

async function deleteUser(id) {
  const sql = 'UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  const [result] = await pool.query(sql, [id]);
  return result.affectedRows;
}

async function updatePassword(id, passwordHash) {
  const sql = 'UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  const [result] = await pool.query(sql, [passwordHash, id]);
  return result.affectedRows;
}

module.exports = {
  findByUsername,
  findById,
  createUser,
  getUsers,
  updateUser,
  deleteUser,
  updatePassword,
};
