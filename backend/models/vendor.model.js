const pool = require('../config/database');
const logger = require('../utils/logger');

async function executeQuery(sql, params, operation) {
  try {
    return await pool.execute(sql, params);
  } catch (err) {
    logger.error(
      'Vendor DB error operation=%s sql=%s params=%o code=%s sqlState=%s message=%s stack=%s',
      operation,
      sql,
      params,
      err.code,
      err.sqlState,
      err.sqlMessage || err.message,
      err.stack
    );
    const dbError = new Error(`Database error during ${operation}`);
    dbError.status = 500;
    dbError.code = err.code;
    dbError.sql = sql;
    dbError.params = params;
    throw dbError;
  }
}

async function createVendor(vendor) {
  const { code, name, contact_person, email, phone, address, gst_number, status } = vendor;
  const sql = 'INSERT INTO vendors (code, name, contact_person, email, phone, address, gst_number, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
  const params = [
    code,
    name,
    contact_person ?? null,
    email ?? null,
    phone ?? null,
    address ?? null,
    gst_number ?? null,
    status || 'pending',
  ];
  const [result] = await executeQuery(sql, params, 'createVendor');
  return result.insertId;
}

async function updateVendor(id, vendor) {
  const updates = [];
  const params = [];

  if (vendor.code !== undefined) {
    updates.push('code = ?');
    params.push(vendor.code);
  }
  if (vendor.name !== undefined) {
    updates.push('name = ?');
    params.push(vendor.name);
  }
  if (vendor.contact_person !== undefined) {
    updates.push('contact_person = ?');
    params.push(vendor.contact_person ?? null);
  }
  if (vendor.email !== undefined) {
    updates.push('email = ?');
    params.push(vendor.email ?? null);
  }
  if (vendor.phone !== undefined) {
    updates.push('phone = ?');
    params.push(vendor.phone ?? null);
  }
  if (vendor.address !== undefined) {
    updates.push('address = ?');
    params.push(vendor.address ?? null);
  }
  if (vendor.gst_number !== undefined) {
    updates.push('gst_number = ?');
    params.push(vendor.gst_number ?? null);
  }
  if (vendor.status !== undefined) {
    updates.push('status = ?');
    params.push(vendor.status ?? null);
  }

  if (!updates.length) {
    return null;
  }

  const sql = `UPDATE vendors SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
  params.push(id);
  const [result] = await executeQuery(sql, params, 'updateVendor');
  return result.affectedRows ? id : null;
}

async function deleteVendor(id) {
  const sql = 'UPDATE vendors SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  const params = ['inactive', id];
  logger.debug('deleteVendor executing SQL=%s params=%o', sql, params);
  const [result] = await executeQuery(sql, params, 'deleteVendor');
  return result.affectedRows;
}

async function getVendorById(id) {
  const [rows] = await executeQuery('SELECT * FROM vendors WHERE id = ?', [id], 'getVendorById');
  return rows.length ? rows[0] : null;
}

async function getVendors({ search = '', page = 1, limit = 10, status = '' }) {
  const pageNumber = Number(page) || 1;
  const limitNumber = Number(limit) || 10;
  const offset = (pageNumber - 1) * limitNumber;
  const filters = [];
  let whereClause = 'WHERE 1=1';

  if (search) {
    filters.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    whereClause += ' AND (name LIKE ? OR code LIKE ? OR contact_person LIKE ? OR email LIKE ?)';
  }
  if (status) {
    filters.push(status);
    whereClause += ' AND status = ?';
  }

  const sql = `SELECT SQL_CALC_FOUND_ROWS * FROM vendors ${whereClause} ORDER BY created_at DESC LIMIT ${limitNumber} OFFSET ${offset}`;
  logger.debug('getVendors SQL=%s params=%o', sql, filters);
  const [rows] = await executeQuery(sql, filters, 'getVendors');
  const [countRows] = await executeQuery('SELECT FOUND_ROWS() AS total', [], 'getVendorsCount');
  const total = countRows[0]?.total || 0;
  return { data: rows, total };
}

module.exports = {
  createVendor,
  updateVendor,
  deleteVendor,
  getVendorById,
  getVendors,
};
