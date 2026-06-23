const auditModel = require('../models/audit.model');

async function listAuditLogs(filters) {
  return auditModel.getAuditLogs(filters);
}

async function logEvent({ user_id, event_type, event_description, entity_type, entity_id, ip_address = null, user_agent = null }) {
  return auditModel.createAudit({ user_id, event_type, event_description, entity_type, entity_id, ip_address, user_agent });
}

module.exports = {
  listAuditLogs,
  logEvent,
};
