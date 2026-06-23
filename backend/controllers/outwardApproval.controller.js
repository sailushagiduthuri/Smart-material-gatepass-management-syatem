const { validationResult } = require('express-validator');
const approvalService = require('../services/approval.service');

async function recommendOutwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.recommendOutwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Outward request recommended successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function approveOutwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.approveOutwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Outward request approved successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

async function rejectOutwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const comment = req.body.comment || '';
    await approvalService.rejectOutwardRequest(req.params.id, req.user, comment);
    res.json({ success: true, message: 'Outward request rejected successfully' });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
}

module.exports = {
  recommendOutwardRequest,
  approveOutwardRequest,
  rejectOutwardRequest,
};
