const pool = require('../config/database');

async function queryReports({ startDate, endDate, vendorId, material, status }) {
  // Simple report queries for outward, inward and gatepasses
  const params = [];
  let where = 'WHERE 1=1';
  if (startDate) { where += ' AND r.created_at >= ?'; params.push(startDate); }
  if (endDate) { where += ' AND r.created_at <= ?'; params.push(endDate); }
  if (vendorId) { where += ' AND r.vendor_id = ?'; params.push(vendorId); }
  if (material) { where += ' AND r.material_name LIKE ?'; params.push(`%${material}%`); }
  if (status) { where += ' AND r.status = ?'; params.push(status); }

  const outwardSql = `SELECT r.* FROM outward_requests r ${where} ORDER BY r.created_at DESC LIMIT 1000`;
  const inwardSql = `SELECT r.* FROM inward_requests r ${where} ORDER BY r.created_at DESC LIMIT 1000`;
  const gatepassSql = `SELECT g.* FROM gatepasses g JOIN outward_requests orq ON g.request_type='outward' AND g.request_id = orq.id JOIN inward_requests ir ON g.request_type='inward' AND g.request_id = ir.id WHERE 1=0`;

  // gatepassSql above is placeholder; fetch gatepasses separately
  const [outwardRows] = await pool.execute(outwardSql, params);
  const [inwardRows] = await pool.execute(inwardSql, params);
  const [gatepassRows] = await pool.execute('SELECT * FROM gatepasses WHERE issued_at >= ? AND issued_at <= ? ORDER BY issued_at DESC LIMIT 1000', [startDate || '1970-01-01', endDate || new Date().toISOString()]);

  return { outwardRequests: outwardRows, inwardRequests: inwardRows, gatepasses: gatepassRows };
}

async function getSummaryReports({ from, to }) {
  const startDate = from ? `${from} 00:00:00` : '1970-01-01 00:00:00';
  const endDate = to ? `${to} 23:59:59` : '9999-12-31 23:59:59';

  const [outwardRows] = await pool.execute(
    'SELECT id, material_name, quantity, unit, status, created_at FROM outward_requests WHERE created_at >= ? AND created_at <= ? ORDER BY created_at DESC LIMIT 1000',
    [startDate, endDate]
  );

  const [inwardRows] = await pool.execute(
    'SELECT id, material_name, quantity, unit, status, created_at FROM inward_requests WHERE created_at >= ? AND created_at <= ? ORDER BY created_at DESC LIMIT 1000',
    [startDate, endDate]
  );

  const results = [];
  outwardRows.forEach(r => {
    results.push({
      id: `OUT-${r.id}`,
      summary: `Outward Request: ${r.material_name} (${r.quantity} ${r.unit || 'Nos'}) - Status: ${r.status} (Created: ${new Date(r.created_at).toLocaleDateString()})`
    });
  });

  inwardRows.forEach(r => {
    results.push({
      id: `INW-${r.id}`,
      summary: `Inward Request: ${r.material_name} (${r.quantity} ${r.unit || 'Nos'}) - Status: ${r.status} (Created: ${new Date(r.created_at).toLocaleDateString()})`
    });
  });

  return results;
}

module.exports = { queryReports, getSummaryReports };
