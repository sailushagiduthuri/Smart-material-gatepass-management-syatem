const outwardModel = require('../models/outward.model');

async function createOutward(requestData) {
  return outwardModel.createOutwardRequest(requestData);
}

async function getOutwardById(id) {
  return outwardModel.getOutwardRequestById(id);
}

async function listOutward(params) {
  return outwardModel.listOutwardRequests(params);
}

module.exports = {
  createOutward,
  getOutwardById,
  listOutward,
};
