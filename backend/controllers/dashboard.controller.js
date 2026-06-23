const pool = require('../config/database');

async function getMonthlyTrend(vendorId = null) {
  const months = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: monthNames[d.getMonth()],
      year: d.getFullYear(),
      monthNum: d.getMonth() + 1
    });
  }

  // Fetch outward requests grouped by month/year
  let outwardSql = `
    SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS count
    FROM outward_requests
    WHERE status != 'draft' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
  `;
  const outwardParams = [];
  if (vendorId) {
    outwardSql += ' AND vendor_id = ?';
    outwardParams.push(vendorId);
  }
  outwardSql += ' GROUP BY YEAR(created_at), MONTH(created_at), DATE_FORMAT(created_at, \'%b\')';
  
  const [outwardRows] = await pool.query(outwardSql, outwardParams);

  // Fetch inward requests grouped by month/year
  let inwardSql = `
    SELECT DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS count
    FROM inward_requests
    WHERE status != 'draft' AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
  `;
  const inwardParams = [];
  if (vendorId) {
    inwardSql += ' AND vendor_id = ?';
    inwardParams.push(vendorId);
  }
  inwardSql += ' GROUP BY YEAR(created_at), MONTH(created_at), DATE_FORMAT(created_at, \'%b\')';
  
  const [inwardRows] = await pool.query(inwardSql, inwardParams);

  // Map rows to the months array
  const labels = months.map(m => m.label);
  const outwardCounts = months.map(m => {
    const row = outwardRows.find(r => r.month === m.label);
    return row ? row.count : 0;
  });
  const inwardCounts = months.map(m => {
    const row = inwardRows.find(r => r.month === m.label);
    return row ? row.count : 0;
  });

  return {
    labels,
    outward: outwardCounts,
    inward: inwardCounts
  };
}

async function getDashboardData(vendorId = null) {
  let outwardSql = 'SELECT COUNT(*) AS outwardCount FROM outward_requests WHERE status != "draft"';
  let inwardSql = 'SELECT COUNT(*) AS inwardCount FROM inward_requests WHERE status != "draft"';
  let securitySql = 'SELECT COUNT(*) AS securityCount FROM security_logs WHERE action = "verify"';
  let vendorSql = "SELECT COUNT(*) AS activeVendors FROM vendors WHERE status = 'approved'";
  let gatepassSql = "SELECT COUNT(*) AS pendingGatepasses FROM gatepasses WHERE entry_status = 'pending'";

  const outwardParams = [];
  const inwardParams = [];
  const securityParams = [];
  const gatepassParams = [];

  if (vendorId) {
    outwardSql += ' AND vendor_id = ?';
    outwardParams.push(vendorId);

    inwardSql += ' AND vendor_id = ?';
    inwardParams.push(vendorId);

    securitySql = `
      SELECT COUNT(*) AS securityCount 
      FROM security_logs sl 
      JOIN gatepasses gp ON sl.gatepass_id = gp.id 
      LEFT JOIN outward_requests outw ON gp.request_type = 'outward' AND gp.request_id = outw.id 
      LEFT JOIN inward_requests inw ON gp.request_type = 'inward' AND gp.request_id = inw.id 
      WHERE sl.action = 'verify' AND COALESCE(outw.vendor_id, inw.vendor_id) = ?
    `;
    securityParams.push(vendorId);

    gatepassSql = `
      SELECT COUNT(*) AS pendingGatepasses 
      FROM gatepasses gp 
      LEFT JOIN outward_requests outw ON gp.request_type = 'outward' AND gp.request_id = outw.id 
      LEFT JOIN inward_requests inw ON gp.request_type = 'inward' AND gp.request_id = inw.id 
      WHERE gp.entry_status = 'pending' AND COALESCE(outw.vendor_id, inw.vendor_id) = ?
    `;
    gatepassParams.push(vendorId);
  }

  const [[{ outwardCount }]] = await pool.query(outwardSql, outwardParams);
  const [[{ inwardCount }]] = await pool.query(inwardSql, inwardParams);
  const [[{ securityCount }]] = await pool.query(securitySql, securityParams);
  const [[{ activeVendors }]] = await pool.query(vendorSql);
  const [[{ pendingGatepasses }]] = await pool.query(gatepassSql, gatepassParams);

  const monthlyTrend = await getMonthlyTrend(vendorId);

  return {
    movementsTracked: outwardCount + inwardCount,
    securityValidated: securityCount,
    operationalVisibility: 'Active',
    vendorPipeline: vendorId ? 1 : activeVendors,
    outboundRequests: outwardCount,
    inboundRequests: inwardCount,
    gatepassQueue: pendingGatepasses,
    monthlyTrend
  };
}

async function getAdminDashboard(req, res, next) {
  try {
    const data = await getDashboardData(null);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getVendorDashboard(req, res, next) {
  try {
    const vendorId = req.user.vendorId || req.user.vendor_id;
    const data = await getDashboardData(vendorId || null);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getSecurityDashboard(req, res, next) {
  try {
    const data = await getDashboardData(null);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getOSExecutiveDashboard(req, res, next) {
  try {
    const data = await getDashboardData(null);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function getSectionHeadDashboard(req, res, next) {
  try {
    const data = await getDashboardData(null);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAdminDashboard,
  getVendorDashboard,
  getSecurityDashboard,
  getOSExecutiveDashboard,
  getSectionHeadDashboard
};
