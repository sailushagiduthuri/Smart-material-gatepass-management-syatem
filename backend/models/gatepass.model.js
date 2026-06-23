const pool = require('../config/database');

async function createGatepass(gatepass) {
  const { gatepass_number, request_type, request_id, qr_code_text, pdf_path } = gatepass;
  const [result] = await pool.execute(
    'INSERT INTO gatepasses (gatepass_number, request_type, request_id, qr_code_text, pdf_path) VALUES (?, ?, ?, ?, ?)',
    [gatepass_number, request_type, request_id, qr_code_text, pdf_path]
  );
  return result.insertId;
}

async function getGatepassById(id) {
  const [rows] = await pool.execute(
    `SELECT gp.*, sl.attachment_path AS verification_photo, sl.remarks AS verification_remarks, sl.created_at AS verified_at, u.full_name AS verified_by_name, sl.load_quantity AS verification_load_quantity
     FROM gatepasses gp
     LEFT JOIN security_logs sl ON sl.gatepass_id = gp.id AND sl.action = 'verify'
     LEFT JOIN users u ON sl.verified_by = u.id
     WHERE gp.id = ? 
     ORDER BY sl.id DESC LIMIT 1`,
    [id]
  );
  return rows.length ? rows[0] : null;
}

async function getGatepassByNumber(gatepass_number) {
  const [rows] = await pool.execute(
    `SELECT gp.*, sl.attachment_path AS verification_photo, sl.remarks AS verification_remarks, sl.created_at AS verified_at, u.full_name AS verified_by_name, sl.load_quantity AS verification_load_quantity
     FROM gatepasses gp
     LEFT JOIN security_logs sl ON sl.gatepass_id = gp.id AND sl.action = 'verify'
     LEFT JOIN users u ON sl.verified_by = u.id
     WHERE gp.gatepass_number = ? 
     ORDER BY sl.id DESC LIMIT 1`,
    [gatepass_number]
  );
  return rows.length ? rows[0] : null;
}

async function getGatepassForRequest(request_type, request_id) {
  const [rows] = await pool.execute(
    `SELECT gp.*, sl.attachment_path AS verification_photo, sl.remarks AS verification_remarks, sl.created_at AS verified_at, u.full_name AS verified_by_name, sl.load_quantity AS verification_load_quantity
     FROM gatepasses gp
     LEFT JOIN security_logs sl ON sl.gatepass_id = gp.id AND sl.action = 'verify'
     LEFT JOIN users u ON sl.verified_by = u.id
     WHERE gp.request_type = ? AND gp.request_id = ? 
     ORDER BY sl.id DESC LIMIT 1`,
    [request_type, request_id]
  );
  return rows.length ? rows[0] : null;
}

async function updateGatepassEntryExit(gatepass_id, entry_status, entry_time = null, exit_time = null) {
  const [result] = await pool.execute(
    'UPDATE gatepasses SET entry_status = ?, entry_time = ?, exit_time = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [entry_status, entry_time, exit_time, gatepass_id]
  );
  return result.affectedRows;
}

async function listGatepasses({ page = 1, limit = 10, search = '', vendorId = null, userRole = null }) {
  const limitNum = Math.max(1, Math.min(100, parseInt(limit) || 10));
  const offsetNum = (page - 1) * limitNum;
  
  let countSql = `
    SELECT COUNT(*) AS total
    FROM gatepasses gp
    LEFT JOIN outward_requests outw ON gp.request_type = 'outward' AND gp.request_id = outw.id
    LEFT JOIN inward_requests inw ON gp.request_type = 'inward' AND gp.request_id = inw.id
    LEFT JOIN vendors v ON v.id = COALESCE(outw.vendor_id, inw.vendor_id)
    WHERE 1=1
  `;
  
  let sql = `
    SELECT 
      gp.*,
      gp.entry_status AS status,
      gp.issued_at AS created_at,
      COALESCE(outw.material_name, inw.material_name) AS material_name,
      COALESCE(outw.quantity, inw.quantity) AS quantity,
      COALESCE(outw.unit, inw.unit) AS unit,
      v.name AS vendor_name
    FROM gatepasses gp
    LEFT JOIN outward_requests outw ON gp.request_type = 'outward' AND gp.request_id = outw.id
    LEFT JOIN inward_requests inw ON gp.request_type = 'inward' AND gp.request_id = inw.id
    LEFT JOIN vendors v ON v.id = COALESCE(outw.vendor_id, inw.vendor_id)
    WHERE 1=1
  `;
  
  const params = [];

  if (userRole === 'Vendor' && vendorId) {
    const filter = ' AND COALESCE(outw.vendor_id, inw.vendor_id) = ?';
    sql += filter;
    countSql += filter;
    params.push(vendorId);
  }

  if (search) {
    const filter = ' AND (gp.gatepass_number LIKE ? OR COALESCE(outw.material_name, inw.material_name) LIKE ? OR v.name LIKE ?)';
    sql += filter;
    countSql += filter;
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY gp.issued_at DESC LIMIT ' + limitNum + ' OFFSET ' + offsetNum;

  const [rows] = await pool.query(sql, params);
  const [countRows] = await pool.query(countSql, params);
  const total = countRows[0] ? countRows[0].total : 0;
  
  const formatted = rows.map(r => ({
    ...r,
    material_summary: `${r.material_name} (${r.quantity} ${r.unit || 'Nos'})`
  }));

  return { data: formatted, total };
}

module.exports = {
  createGatepass,
  getGatepassById,
  getGatepassByNumber,
  getGatepassForRequest,
  updateGatepassEntryExit,
  listGatepasses,
};
