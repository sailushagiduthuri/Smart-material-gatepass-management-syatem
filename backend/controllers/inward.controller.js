const { validationResult } = require('express-validator');
const inwardService = require('../services/inward.service');
const approvalService = require('../services/approval.service');
const gatepassModel = require('../models/gatepass.model');
const notificationHelper = require('../services/notification.helper');

async function createInwardRequest(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const payload = {
      ...req.body,
      created_by: req.user.id,
      status: 'pending',
      approval_stage: 'vendor',
    };

    const requestId = await inwardService.createInward(payload);

    // Trigger in-app notification for OS Executives
    await notificationHelper.notifyOSExecutives(
      'New Inward Request Pending',
      `Inward request Ref #${requestId} for ${payload.material_name} is pending recommendation.`
    );

    // Asynchronously notify OS Executive via email
    (async () => {
      try {
        const pool = require('../config/database');
        const emailService = require('../services/email.service');
        const [executors] = await pool.query(
          "SELECT u.email, u.full_name FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = 'OS Executive' AND u.is_active = 1"
        );
        for (const ex of executors) {
          await emailService.sendMail({
            to: ex.email,
            subject: `New Inward Request Pending Recommendation - Ref #${requestId}`,
            html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                     <h2 style="color: #1e3a8a;">BHEL HPVP Material Gatepass</h2>
                     <p>Dear ${ex.full_name},</p>
                     <p>A new inward request has been created and is pending review and recommendation.</p>
                     <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                       <tr>
                         <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background-color: #f8fafc;">Request ID</td>
                         <td style="padding: 8px; border: 1px solid #cbd5e1;">#${requestId}</td>
                       </tr>
                       <tr>
                         <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background-color: #f8fafc;">Material Name</td>
                         <td style="padding: 8px; border: 1px solid #cbd5e1;">${payload.material_name}</td>
                       </tr>
                       <tr>
                         <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background-color: #f8fafc;">Quantity</td>
                         <td style="padding: 8px; border: 1px solid #cbd5e1;">${payload.quantity} ${payload.unit || 'Nos'}</td>
                       </tr>
                       <tr>
                         <td style="padding: 8px; border: 1px solid #cbd5e1; font-weight: bold; background-color: #f8fafc;">Vehicle Number</td>
                         <td style="padding: 8px; border: 1px solid #cbd5e1;">${payload.vehicle_number || 'N/A'}</td>
                       </tr>
                     </table>
                     <p style="margin-top: 20px;">Please login to the portal to take action.</p>
                   </div>`
          });
        }
      } catch (mailErr) {
        console.error('[EMAIL_TRIGGER_ERROR] Failed to send request creation email:', mailErr);
      }
    })();

    res.status(201).json({ success: true, data: { id: requestId } });
  } catch (err) {
    next(err);
  }
}

async function getInwardRequest(req, res, next) {
  try {
    const request = await inwardService.getInwardById(req.params.id);
    if (!request) {
      return res.status(404).json({ success: false, message: 'Inward request not found' });
    }

    if (req.user.role === 'Vendor' && request.vendor_id !== req.user.vendorId) {
      return res.status(403).json({ success: false, message: 'Forbidden: cannot access this request' });
    }

    const approvals = await approvalService.getApprovals('inward', req.params.id);
    const gatepass = await gatepassModel.getGatepassForRequest('inward', req.params.id);
    res.json({ success: true, data: { ...request, approvals, gatepass } });
  } catch (err) {
    next(err);
  }
}

async function listInwardRequests(req, res, next) {
  try {
    const { search, page = 1, limit = 10, status } = req.query;
    const vendorId = req.user.role === 'Vendor' ? req.user.vendorId : null;
    const result = await inwardService.listInward({
      search,
      page,
      limit,
      status,
      vendorId,
      userRole: req.user.role,
    });
    res.json({ success: true, data: result.data, total: result.total });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createInwardRequest,
  getInwardRequest,
  listInwardRequests,
};
