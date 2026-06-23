const securityService = require('../services/securityLogs.service');

async function listSecurityLogs(req, res, next) {
  try {
    const { page = 1, limit = 10, search, entry, exit, gatepassId, officerId } = req.query;
    const result = await securityService.listSecurityLogs({ page, limit, search, entry: entry === 'true', exit: exit === 'true', gatepassId, officerId });
    res.json({ success: true, data: result.data, pagination: { total: result.total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    next(err);
  }
}

module.exports = { listSecurityLogs };
