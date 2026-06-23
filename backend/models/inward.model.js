const pool = require('../config/database');

async function createInwardRequest(request) {
  const {
    vendor_id,
    created_by,
    reference_gatepass_number,
    finished_item_details,
    material_name,
    material_code,
    quantity,
    unit,
    vehicle_number,
    return_date,
    attachment_path,
    status = 'pending',
    approval_stage = 'vendor',
  } = request;

  const nullIfUndefined = (value) => (value === undefined ? null : value);

  const [result] = await pool.execute(
    `INSERT INTO inward_requests (
      vendor_id,
      created_by,
      reference_gatepass_number,
      finished_item_details,
      material_name,
      material_code,
      quantity,
      unit,
      vehicle_number,
      return_date,
      attachment_path,
      status,
      approval_stage
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vendor_id,
      created_by,
      nullIfUndefined(reference_gatepass_number),
      nullIfUndefined(finished_item_details),
      material_name,
      nullIfUndefined(material_code),
      quantity,
      nullIfUndefined(unit),
      nullIfUndefined(vehicle_number),
      nullIfUndefined(return_date),
      nullIfUndefined(attachment_path),
      status,
      approval_stage,
    ]
  );

  return result.insertId;
}

async function updateInwardRequestStatus(id, status, approval_stage) {
  const [result] = await pool.execute(
    'UPDATE inward_requests SET status = ?, approval_stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, approval_stage, id]
  );
  return result.affectedRows;
}

async function attachGatepassToRequest(requestId, gatepassId) {
  const [result] = await pool.execute(
    'UPDATE inward_requests SET gatepass_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [gatepassId, requestId]
  );
  return result.affectedRows;
}

async function getInwardRequestById(id) {
  const [rows] = await pool.execute(
    `SELECT ir.*, v.name AS vendor_name, u.full_name AS created_by_name
     FROM inward_requests ir
     JOIN vendors v ON ir.vendor_id = v.id
     JOIN users u ON ir.created_by = u.id
     WHERE ir.id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? rows[0] : null;
}

async function listInwardRequests({ search = '', page = 1, limit = 10, status = '', vendorId = null, userRole = null }) {
  const offset = (page - 1) * limit;
  const filters = [];
  let whereClause = 'WHERE 1=1';

  if (search) {
    filters.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    whereClause += ' AND (ir.material_name LIKE ? OR ir.material_code LIKE ? OR ir.vehicle_number LIKE ? OR ir.finished_item_details LIKE ?)';
  }

  if (status) {
    filters.push(status);
    whereClause += ' AND ir.status = ?';
  }

  if (userRole === 'Vendor' && vendorId) {
    filters.push(vendorId);
    whereClause += ' AND ir.vendor_id = ?';
  }

  const sql = `SELECT SQL_CALC_FOUND_ROWS ir.*, v.name AS vendor_name, u.full_name AS created_by_name
     FROM inward_requests ir
     JOIN vendors v ON ir.vendor_id = v.id
     JOIN users u ON ir.created_by = u.id
     ${whereClause}
     ORDER BY ir.created_at DESC
     LIMIT ? OFFSET ?`;
  
  const params = [...filters, Number(limit), Number(offset)];
  const [rows] = await pool.query(sql, params);
  const [countRows] = await pool.query('SELECT FOUND_ROWS() AS total');
  const total = countRows[0]?.total || 0;
  return { data: rows, total };
}

module.exports = {
  createInwardRequest,
  updateInwardRequestStatus,
  attachGatepassToRequest,
  getInwardRequestById,
  listInwardRequests,
};
