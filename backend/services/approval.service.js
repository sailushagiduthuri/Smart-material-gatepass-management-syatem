const approvalModel = require('../models/approval.model');
const outwardModel = require('../models/outward.model');
const inwardModel = require('../models/inward.model');
const auditService = require('./audit.service');
const notificationHelper = require('./notification.helper');

async function createApprovalAction({ request_type, request_id, action_by, action_stage, action, comment, user }) {
  const [result] = await Promise.all([
    approvalModel.createApproval({ request_type, request_id, action_by, action_stage, action, comment }),
    auditService.logEvent({
      user_id: user.id,
      event_type: `approval_${action}`,
      event_description: `${user.full_name} ${action} request ${request_type}:${request_id} at stage ${action_stage}`,
      entity_type: 'approval',
      entity_id: request_id,
      ip_address: user.ip_address || null,
      user_agent: user.user_agent || null,
    }),
  ]);
  return result;
}

async function recommendOutwardRequest(requestId, user, comment = '') {
  const request = await outwardModel.getOutwardRequestById(requestId);
  if (!request) {
    throw new Error('Outward request not found');
  }
  if (request.status !== 'pending') {
    throw new Error('Only pending requests can be recommended');
  }
  await outwardModel.updateOutwardRequestStatus(requestId, 'recommended', 'section_head');

  // Trigger in-app notification for Section Heads
  await notificationHelper.notifySectionHeads(
    'Outward Request Recommended',
    `Outward request Ref #${requestId} has been recommended by OS Executive ${user.full_name} and requires your approval.`
  );

  // Asynchronously notify Section Head via email
  (async () => {
    try {
      const pool = require('../config/database');
      const emailService = require('./email.service');
      const [heads] = await pool.query(
        "SELECT u.email, u.full_name FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = 'Section Head' AND u.is_active = 1"
      );
      for (const h of heads) {
        await emailService.sendMail({
          to: h.email,
          subject: `Request Recommended for Approval - Ref #${requestId}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                   <h2 style="color: #1e3a8a;">BHEL HPVP Material Gatepass</h2>
                   <p>Dear ${h.full_name},</p>
                   <p>An outward request has been recommended by OS Executive ${user.full_name} and is pending your approval.</p>
                   <ul>
                     <li><strong>Request ID:</strong> #${requestId}</li>
                     <li><strong>Material Name:</strong> ${request.material_name}</li>
                     <li><strong>Quantity:</strong> ${request.quantity} ${request.unit || 'Nos'}</li>
                     <li><strong>Remarks/Comments:</strong> ${comment || 'No comments'}</li>
                   </ul>
                   <p>Please login to the portal to take action.</p>
                 </div>`
        });
      }
    } catch (mailErr) {
      console.error('[EMAIL_TRIGGER_ERROR] Failed to send recommendation email:', mailErr);
    }
  })();

  return createApprovalAction({
    request_type: 'outward',
    request_id: requestId,
    action_by: user.id,
    action_stage: 'os_executive',
    action: 'recommend',
    comment,
    user,
  });
}

async function approveOutwardRequest(requestId, user, comment = '') {
  const request = await outwardModel.getOutwardRequestById(requestId);
  if (!request) {
    throw new Error('Outward request not found');
  }
  if (request.status !== 'recommended') {
    throw new Error('Only recommended requests can be approved');
  }
  await outwardModel.updateOutwardRequestStatus(requestId, 'approved', 'security');

  // Trigger in-app notification for Vendor/Creator
  await notificationHelper.notifyUser(
    request.created_by,
    'Outward Request Approved',
    `Your outward request Ref #${requestId} for ${request.material_name} has been approved.`
  );
  return createApprovalAction({
    request_type: 'outward',
    request_id: requestId,
    action_by: user.id,
    action_stage: 'section_head',
    action: 'approve',
    comment,
    user,
  });
}

async function rejectOutwardRequest(requestId, user, comment = '') {
  const request = await outwardModel.getOutwardRequestById(requestId);
  if (!request) {
    throw new Error('Outward request not found');
  }
  const allowedStatuses = ['pending', 'recommended'];
  if (!allowedStatuses.includes(request.status)) {
    throw new Error('Only pending or recommended requests can be rejected');
  }

  await outwardModel.updateOutwardRequestStatus(requestId, 'rejected', 'completed');

  // Trigger in-app notification for Vendor/Creator
  await notificationHelper.notifyUser(
    request.created_by,
    'Outward Request Rejected',
    `Your outward request Ref #${requestId} has been rejected by ${user.role} ${user.full_name}.`
  );
  return createApprovalAction({
    request_type: 'outward',
    request_id: requestId,
    action_by: user.id,
    action_stage: user.role === 'OS Executive' ? 'os_executive' : 'section_head',
    action: 'reject',
    comment,
    user,
  });
}

async function getApprovals(requestType, requestId) {
  return approvalModel.getApprovalsByRequest(requestType, requestId);
}

async function recommendInwardRequest(requestId, user, comment = '') {
  const request = await inwardModel.getInwardRequestById(requestId);
  if (!request) {
    throw new Error('Inward request not found');
  }
  if (request.status !== 'pending') {
    throw new Error('Only pending requests can be recommended');
  }
  await inwardModel.updateInwardRequestStatus(requestId, 'recommended', 'section_head');

  // Trigger in-app notification for Section Heads
  await notificationHelper.notifySectionHeads(
    'Inward Request Recommended',
    `Inward request Ref #${requestId} has been recommended by OS Executive ${user.full_name} and requires your approval.`
  );

  // Asynchronously notify Section Head via email
  (async () => {
    try {
      const pool = require('../config/database');
      const emailService = require('./email.service');
      const [heads] = await pool.query(
        "SELECT u.email, u.full_name FROM users u JOIN roles r ON u.role_id = r.id WHERE r.name = 'Section Head' AND u.is_active = 1"
      );
      for (const h of heads) {
        await emailService.sendMail({
          to: h.email,
          subject: `Request Recommended for Approval - Ref #${requestId}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
                   <h2 style="color: #1e3a8a;">BHEL HPVP Material Gatepass</h2>
                   <p>Dear ${h.full_name},</p>
                   <p>An inward request has been recommended by OS Executive ${user.full_name} and is pending your approval.</p>
                   <ul>
                     <li><strong>Request ID:</strong> #${requestId}</li>
                     <li><strong>Material Name:</strong> ${request.material_name}</li>
                     <li><strong>Quantity:</strong> ${request.quantity} ${request.unit || 'Nos'}</li>
                     <li><strong>Remarks/Comments:</strong> ${comment || 'No comments'}</li>
                   </ul>
                   <p>Please login to the portal to take action.</p>
                 </div>`
        });
      }
    } catch (mailErr) {
      console.error('[EMAIL_TRIGGER_ERROR] Failed to send recommendation email:', mailErr);
    }
  })();

  return createApprovalAction({
    request_type: 'inward',
    request_id: requestId,
    action_by: user.id,
    action_stage: 'os_executive',
    action: 'recommend',
    comment,
    user,
  });
}

async function approveInwardRequest(requestId, user, comment = '') {
  const request = await inwardModel.getInwardRequestById(requestId);
  if (!request) {
    throw new Error('Inward request not found');
  }
  if (request.status !== 'recommended') {
    throw new Error('Only recommended requests can be approved');
  }
  await inwardModel.updateInwardRequestStatus(requestId, 'approved', 'security');

  // Trigger in-app notification for Vendor/Creator
  await notificationHelper.notifyUser(
    request.created_by,
    'Inward Request Approved',
    `Your inward request Ref #${requestId} for ${request.material_name} has been approved.`
  );
  return createApprovalAction({
    request_type: 'inward',
    request_id: requestId,
    action_by: user.id,
    action_stage: 'section_head',
    action: 'approve',
    comment,
    user,
  });
}

async function rejectInwardRequest(requestId, user, comment = '') {
  const request = await inwardModel.getInwardRequestById(requestId);
  if (!request) {
    throw new Error('Inward request not found');
  }
  const allowedStatuses = ['pending', 'recommended'];
  if (!allowedStatuses.includes(request.status)) {
    throw new Error('Only pending or recommended requests can be rejected');
  }

  await inwardModel.updateInwardRequestStatus(requestId, 'rejected', 'completed');

  // Trigger in-app notification for Vendor/Creator
  await notificationHelper.notifyUser(
    request.created_by,
    'Inward Request Rejected',
    `Your inward request Ref #${requestId} has been rejected by ${user.role} ${user.full_name}.`
  );
  return createApprovalAction({
    request_type: 'inward',
    request_id: requestId,
    action_by: user.id,
    action_stage: user.role === 'OS Executive' ? 'os_executive' : 'section_head',
    action: 'reject',
    comment,
    user,
  });
}

module.exports = {
  recommendOutwardRequest,
  approveOutwardRequest,
  rejectOutwardRequest,
  recommendInwardRequest,
  approveInwardRequest,
  rejectInwardRequest,
  getApprovals,
};
