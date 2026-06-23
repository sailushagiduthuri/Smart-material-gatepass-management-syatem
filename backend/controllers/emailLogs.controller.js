const emailService = require('../services/emailLogs.service');

async function listEmailLogs(req, res, next) {
  try {
    const { page = 1, limit = 10, search, status, startDate, endDate } = req.query;
    const result = await emailService.listEmailLogs({ page, limit, search, status, startDate, endDate });
    res.json({ success: true, data: result.data, pagination: { total: result.total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    next(err);
  }
}

module.exports = { listEmailLogs };
