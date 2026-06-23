const emailModel = require('../models/email.model');

async function listEmailLogs(filters) {
  return emailModel.getEmailLogs(filters);
}

module.exports = {
  listEmailLogs,
};
