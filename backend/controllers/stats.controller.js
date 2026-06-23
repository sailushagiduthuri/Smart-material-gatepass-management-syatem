const pool = require('../config/database');

async function getSummary(req, res, next) {
  try {
    const [outwardCounts] = await pool.execute(
      `SELECT
        SUM(status = 'pending') AS outward_pending,
        SUM(status = 'recommended') AS outward_recommended,
        SUM(status = 'approved' OR status = 'security_verified' OR status = 'completed') AS outward_approved,
        SUM(status = 'rejected') AS outward_rejected
      FROM outward_requests`
    );

    const [inwardCounts] = await pool.execute(
      `SELECT
        SUM(status = 'pending') AS inward_pending,
        SUM(status = 'recommended') AS inward_recommended,
        SUM(status = 'approved' OR status = 'security_verified' OR status = 'completed') AS inward_approved,
        SUM(status = 'rejected') AS inward_rejected
      FROM inward_requests`
    );

    const [gatepassCounts] = await pool.execute(
      `SELECT
        SUM(entry_status = 'pending') AS gp_pending_entry,
        SUM(entry_status = 'entered') AS gp_entered,
        SUM(entry_status = 'exited') AS gp_exited
      FROM gatepasses`
    );

    const [vendorCounts] = await pool.execute(
      `SELECT
        SUM(status = 'pending') AS vendors_pending,
        SUM(status = 'approved') AS vendors_approved
      FROM vendors`
    );

    res.json({
      success: true,
      data: {
        outward: {
          outward_pending: Number(outwardCounts[0]?.outward_pending) || 0,
          outward_recommended: Number(outwardCounts[0]?.outward_recommended) || 0,
          outward_approved: Number(outwardCounts[0]?.outward_approved) || 0,
          outward_rejected: Number(outwardCounts[0]?.outward_rejected) || 0
        },
        inward: {
          inward_pending: Number(inwardCounts[0]?.inward_pending) || 0,
          inward_recommended: Number(inwardCounts[0]?.inward_recommended) || 0,
          inward_approved: Number(inwardCounts[0]?.inward_approved) || 0,
          inward_rejected: Number(inwardCounts[0]?.inward_rejected) || 0
        },
        gatepasses: gatepassCounts[0] || {},
        vendors: vendorCounts[0] || {},
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary };
