const { validationResult } = require('express-validator');
const approvalService = require('../services/approval.service');

async function recommendInwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.recommendInwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Inward request recommended successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function approveInwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.approveInwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Inward request approved successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function rejectInwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.rejectInwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Inward request rejected successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = {
  recommendInwardRequest,
  approveInwardRequest,
  rejectInwardRequest,
};
