const auditService = require('../services/audit.service');

async function listAuditLogs(req, res, next) {
  try {
    const { page = 1, limit = 10, search, startDate, endDate, userId, activity } = req.query;
    const result = await auditService.listAuditLogs({ page, limit, search, startDate, endDate, userId, activity });
    res.json({ success: true, data: result.data, pagination: { total: result.total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    next(err);
  }
}

module.exports = { listAuditLogs };
