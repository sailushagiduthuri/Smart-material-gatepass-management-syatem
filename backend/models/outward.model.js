const pool = require('../config/database');

async function createOutwardRequest(request) {
  const {
    vendor_id,
    created_by,
    material_name,
    material_code,
    quantity,
    unit,
    purpose,
    vehicle_number,
    expected_return_date,
    attachment_path,
    status = 'pending',
    approval_stage = 'vendor',
  } = request;

  const [result] = await pool.execute(
    `INSERT INTO outward_requests (
      vendor_id,
      created_by,
      material_name,
      material_code,
      quantity,
      unit,
      purpose,
      vehicle_number,
      expected_return_date,
      attachment_path,
      status,
      approval_stage
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      vendor_id,
      created_by,
      material_name,
      material_code,
      quantity,
      unit || 'Nos',
      purpose || null,
      vehicle_number || null,
      expected_return_date || null,
      attachment_path || null,
      status,
      approval_stage,
    ]
  );

  return result.insertId;
}

async function updateOutwardRequestStatus(id, status, approval_stage) {
  const [result] = await pool.execute(
    'UPDATE outward_requests SET status = ?, approval_stage = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [status, approval_stage, id]
  );
  return result.affectedRows;
}

async function attachGatepassToRequest(requestId, gatepassId) {
  const [result] = await pool.execute(
    'UPDATE outward_requests SET gatepass_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [gatepassId, requestId]
  );
  return result.affectedRows;
}

async function getOutwardRequestById(id) {
  const [rows] = await pool.execute(
    `SELECT orq.*, v.name as vendor_name, u.full_name as created_by_name
     FROM outward_requests orq
     JOIN vendors v ON orq.vendor_id = v.id
     JOIN users u ON orq.created_by = u.id
     WHERE orq.id = ? LIMIT 1`,
    [id]
  );
  return rows.length ? rows[0] : null;
}

async function listOutwardRequests({ search = '', page = 1, limit = 10, status = '', vendorId = null, userRole = null }) {
  const offset = (page - 1) * limit;
  const filters = [];
  let whereClause = 'WHERE 1=1';

  if (search) {
    filters.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    whereClause += ' AND (orq.material_name LIKE ? OR orq.material_code LIKE ? OR orq.vehicle_number LIKE ? OR orq.purpose LIKE ?)';
  }

  if (status) {
    filters.push(status);
    whereClause += ' AND orq.status = ?';
  }

  if (userRole === 'Vendor' && vendorId) {
    filters.push(vendorId);
    whereClause += ' AND orq.vendor_id = ?';
  }

  const sql = `SELECT SQL_CALC_FOUND_ROWS orq.*, v.name AS vendor_name, u.full_name AS created_by_name
     FROM outward_requests orq
     JOIN vendors v ON orq.vendor_id = v.id
     JOIN users u ON orq.created_by = u.id
     ${whereClause}
     ORDER BY orq.created_at DESC
     LIMIT ? OFFSET ?`;

  const params = [...filters, Number(limit), Number(offset)];
  const placeholderCount = (sql.match(/\?/g) || []).length;

  console.log('SQL:', sql);
  console.log('PARAMS:', params);
  console.log('PLACEHOLDERS:', placeholderCount, 'PARAMS_LENGTH:', params.length);

  if (params.length !== placeholderCount) {
    throw new Error(`Outward request query parameter mismatch: expected ${placeholderCount} params but got ${params.length}`);
  }

  const [rows] = await pool.query(sql, params);
  const [countRows] = await pool.query('SELECT FOUND_ROWS() AS total');
  const total = countRows[0]?.total || 0;
  return { data: rows, total };
}

module.exports = {
  createOutwardRequest,
  updateOutwardRequestStatus,
  attachGatepassToRequest,
  getOutwardRequestById,
  listOutwardRequests,
};
