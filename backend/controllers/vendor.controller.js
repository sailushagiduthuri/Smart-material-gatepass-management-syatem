const { validationResult } = require('express-validator');
const logger = require('../utils/logger');
const vendorService = require('../services/vendor.service');

async function createVendor(req, res, next) {
  try {
    logger.info('createVendor request body: %o', req.body);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { code, vendor_name, name, contact_person, email, phone, address, status, gst_number } = req.body;
    const vendorName = name ?? vendor_name;
    const missingFields = [];
    if (!code) missingFields.push('code');
    if (!vendorName) missingFields.push('name');
    if (missingFields.length) {
      return res.status(400).json({ success: false, message: 'Missing required fields', fields: missingFields });
    }

    const vendorId = await vendorService.createVendor({
      code,
      name: vendorName,
      contact_person: contact_person ?? null,
      email: email ?? null,
      phone: phone ?? null,
      address: address ?? null,
      status: status ?? null,
      gst_number: gst_number ?? null,
    });
    res.status(201).json({ success: true, data: { id: vendorId } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Vendor code or email already exists. Please use a unique value.',
        code: 'ER_DUP_ENTRY'
      });
    }
    if (err.status === 500) {
      logger.error('createVendor failed: %o', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        code: err.code || 'DB_ERROR',
        sql: err.sql,
        params: err.params,
      });
    }
    next(err);
  }
}

async function updateVendor(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { vendor_name, name } = req.body;
    const vendorName = name ?? vendor_name;
    const updatePayload = { ...req.body };
    if (vendorName !== undefined) {
      updatePayload.name = vendorName;
    }

    if (Object.keys(updatePayload).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields provided to update' });
    }

    const updatedId = await vendorService.updateVendor(req.params.id, updatePayload);
    if (!updatedId) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.json({ success: true, data: { id: updatedId } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: 'Vendor code or email already exists. Please use a unique value.',
        code: 'ER_DUP_ENTRY'
      });
    }
    if (err.status === 500) {
      logger.error('updateVendor failed: %o', err);
      return res.status(500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        code: err.code || 'DB_ERROR',
        sql: err.sql,
        params: err.params,
      });
    }
    next(err);
  }
}

async function deleteVendor(req, res, next) {
  try {
    const deleted = await vendorService.deleteVendor(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.json({ success: true, message: 'Vendor deactivated successfully' });
  } catch (err) {
    next(err);
  }
}

async function listVendors(req, res, next) {
  try {
    const userRole = String(req.user.role || req.user.role_name || '').toLowerCase();
    if (userRole === 'vendor') {
      const vendorId = req.user.vendorId;
      if (!vendorId) {
        return res.json({ success: true, data: [], total: 0 });
      }
      const vendor = await vendorService.getVendorById(vendorId);
      return res.json({ success: true, data: vendor ? [vendor] : [], total: vendor ? 1 : 0 });
    }

    const { search, page = 1, limit = 10, status } = req.query;
    const result = await vendorService.getVendors({ search, page, limit, status });
    res.json({ success: true, data: result.data, total: result.total });
  } catch (err) {
    next(err);
  }
}

async function getVendor(req, res, next) {
  try {
    const userRole = String(req.user.role || req.user.role_name || '').toLowerCase();
    if (userRole === 'vendor') {
      const vendorId = req.user.vendorId;
      if (Number(req.params.id) !== Number(vendorId)) {
        return res.status(403).json({ success: false, message: 'Forbidden: insufficient privileges' });
      }
    }

    const vendor = await vendorService.getVendorById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }
    res.json({ success: true, data: vendor });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createVendor,
  updateVendor,
  deleteVendor,
  listVendors,
  getVendor,
};
