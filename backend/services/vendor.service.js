const vendorModel = require('../models/vendor.model');

function sanitizeVendorPayload(payload) {
  return {
    code: payload.code,
    name: payload.name ?? payload.vendor_name,
    contact_person: payload.contact_person ?? null,
    email: payload.email ?? null,
    phone: payload.phone ?? null,
    address: payload.address ?? null,
    gst_number: payload.gst_number ?? null,
    status: payload.status ?? null,
  };
}

function sanitizeVendorUpdatePayload(payload) {
  const sanitized = {};

  if (payload.code !== undefined) sanitized.code = payload.code;
  if (payload.name !== undefined || payload.vendor_name !== undefined) {
    sanitized.name = payload.name ?? payload.vendor_name;
  }
  if (payload.contact_person !== undefined) sanitized.contact_person = payload.contact_person ?? null;
  if (payload.email !== undefined) sanitized.email = payload.email ?? null;
  if (payload.phone !== undefined) sanitized.phone = payload.phone ?? null;
  if (payload.address !== undefined) sanitized.address = payload.address ?? null;
  if (payload.gst_number !== undefined) sanitized.gst_number = payload.gst_number ?? null;
  if (payload.status !== undefined) sanitized.status = payload.status ?? null;

  return sanitized;
}

async function createVendor(data) {
  return vendorModel.createVendor(sanitizeVendorPayload(data));
}

async function updateVendor(id, data) {
  return vendorModel.updateVendor(id, sanitizeVendorUpdatePayload(data));
}

async function deleteVendor(id) {
  return vendorModel.deleteVendor(id);
}

async function getVendorById(id) {
  return vendorModel.getVendorById(id);
}

async function getVendors(params) {
  return vendorModel.getVendors(params);
}

module.exports = {
  createVendor,
  updateVendor,
  deleteVendor,
  getVendorById,
  getVendors,
};
