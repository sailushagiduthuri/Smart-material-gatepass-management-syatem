const securityModel = require('../models/securityLog.model');

async function listSecurityLogs(filters) {
  return securityModel.getSecurityLogs(filters);
}

module.exports = {
  listSecurityLogs,
};
