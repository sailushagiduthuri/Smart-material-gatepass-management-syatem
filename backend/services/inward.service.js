const inwardModel = require('../models/inward.model');

async function createInward(requestData) {
  return inwardModel.createInwardRequest(requestData);
}

async function getInwardById(id) {
  return inwardModel.getInwardRequestById(id);
}

async function listInward(params) {
  return inwardModel.listInwardRequests(params);
}

module.exports = {
  createInward,
  getInwardById,
  listInward,
};
