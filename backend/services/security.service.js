const gatepassModel = require('../models/gatepass.model');
const outwardModel = require('../models/outward.model');
const inwardModel = require('../models/inward.model');
const securityLogModel = require('../models/securityLog.model');
const auditService = require('./audit.service');
const notificationHelper = require('./notification.helper');

async function findGatepass(idOrNumber) {
  if (!idOrNumber) return null;
  let gatepass = null;
  if (!isNaN(idOrNumber)) {
    gatepass = await gatepassModel.getGatepassById(Number(idOrNumber));
  }
  if (!gatepass) {
    gatepass = await gatepassModel.getGatepassByNumber(String(idOrNumber).trim());
  }
  return gatepass;
}

async function verifyGatepass(gatepassIdOrNumber, user, remarks = '', attachmentPath = null, loadQuantity = null) {
  const gatepass = await findGatepass(gatepassIdOrNumber);
  if (!gatepass) {
    throw new Error('Gatepass not found');
  }

  let request;
  if (gatepass.request_type === 'outward') {
    request = await outwardModel.getOutwardRequestById(gatepass.request_id);
  } else {
    request = await inwardModel.getInwardRequestById(gatepass.request_id);
  }

  if (!request) {
    throw new Error('Related request not found');
  }

  if (request.status !== 'approved' && request.status !== 'security_verified' && request.status !== 'pending' && request.status !== 'recommended') {
    throw new Error('Only pending, recommended, or approved requests can be verified by security');
  }

  const updateFn = gatepass.request_type === 'outward' ? outwardModel.updateOutwardRequestStatus : inwardModel.updateInwardRequestStatus;
  await Promise.all([
    updateFn(request.id, 'security_verified', 'completed'),
    securityLogModel.createSecurityLog({ gatepass_id: gatepass.id, verified_by: user.id, action: 'verify', remarks, attachment_path: attachmentPath, load_quantity: loadQuantity }),
    auditService.logEvent({
      user_id: user.id,
      event_type: 'security_verify',
      event_description: `${user.full_name} verified gatepass ${gatepass.gatepass_number}`,
      entity_type: 'gatepass',
      entity_id: gatepass.id,
      ip_address: user.ip_address || null,
      user_agent: user.user_agent || null,
    }),
    notificationHelper.notifyUser(
      request.created_by,
      'Gatepass Security Verified',
      `Your gatepass ${gatepass.gatepass_number} has been verified by security.`
    ),
  ]);

  return gatepass;
}

async function markGatepassEntry(gatepassIdOrNumber, user, remarks = '') {
  const gatepass = await findGatepass(gatepassIdOrNumber);
  if (!gatepass) {
    throw new Error('Gatepass not found');
  }
  if (gatepass.entry_status !== 'pending') {
    throw new Error('Gatepass has already been processed for entry');
  }

  const request = gatepass.request_type === 'outward' 
    ? await outwardModel.getOutwardRequestById(gatepass.request_id)
    : await inwardModel.getInwardRequestById(gatepass.request_id);

  const now = new Date();
  await Promise.all([
    gatepassModel.updateGatepassEntryExit(gatepass.id, 'entered', now, null),
    securityLogModel.createSecurityLog({ gatepass_id: gatepass.id, verified_by: user.id, action: 'entry', remarks }),
    auditService.logEvent({
      user_id: user.id,
      event_type: 'security_entry',
      event_description: `${user.full_name} recorded entry for gatepass ${gatepass.gatepass_number}`,
      entity_type: 'gatepass',
      entity_id: gatepass.id,
      ip_address: user.ip_address || null,
      user_agent: user.user_agent || null,
    }),
    request ? notificationHelper.notifyUser(
      request.created_by,
      'Vehicle Entry Recorded',
      `Vehicle for gatepass ${gatepass.gatepass_number} has entered BHEL HPVP premises.`
    ) : Promise.resolve(),
  ]);

  return await gatepassModel.getGatepassById(gatepass.id);
}

async function markGatepassExit(gatepassIdOrNumber, user, remarks = '') {
  const gatepass = await findGatepass(gatepassIdOrNumber);
  if (!gatepass) {
    throw new Error('Gatepass not found');
  }
  if (gatepass.entry_status !== 'entered') {
    throw new Error('Gatepass must be marked entered before exit');
  }

  const request = gatepass.request_type === 'outward' 
    ? await outwardModel.getOutwardRequestById(gatepass.request_id)
    : await inwardModel.getInwardRequestById(gatepass.request_id);

  const now = new Date();
  const updateFn = gatepass.request_type === 'outward' ? outwardModel.updateOutwardRequestStatus : inwardModel.updateInwardRequestStatus;
  await Promise.all([
    gatepassModel.updateGatepassEntryExit(gatepass.id, 'exited', gatepass.entry_time, now),
    updateFn(gatepass.request_id, 'completed', 'completed'),
    securityLogModel.createSecurityLog({ gatepass_id: gatepass.id, verified_by: user.id, action: 'exit', remarks }),
    auditService.logEvent({
      user_id: user.id,
      event_type: 'security_exit',
      event_description: `${user.full_name} recorded exit for gatepass ${gatepass.gatepass_number}`,
      entity_type: 'gatepass',
      entity_id: gatepass.id,
      ip_address: user.ip_address || null,
      user_agent: user.user_agent || null,
    }),
    request ? notificationHelper.notifyUser(
      request.created_by,
      'Vehicle Exit Recorded',
      `Vehicle for gatepass ${gatepass.gatepass_number} has exited BHEL HPVP premises.`
    ) : Promise.resolve(),
  ]);

  return await gatepassModel.getGatepassById(gatepass.id);
}

module.exports = {
  verifyGatepass,
  markGatepassEntry,
  markGatepassExit,
};
