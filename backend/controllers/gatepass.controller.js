const gatepassService = require('../services/gatepass.service');
const securityService = require('../services/security.service');

async function generateOutwardGatepass(req, res, next) {
  try {
    const gatepass = await gatepassService.generateGatepassForOutward(req.params.id, req.user);
    res.status(201).json({ success: true, data: gatepass });
  } catch (err) {
    if (err.message === 'Gatepass already generated for this request') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

async function getGatepass(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!id || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid Gatepass ID' });
    }
    const gatepass = await gatepassService.getGatepass(id);
    res.json({ success: true, data: gatepass });
  } catch (err) {
    if (err.message === 'Gatepass not found') {
      return res.status(404).json({ success: false, message: err.message });
    }
    next(err);
  }
}

async function generateInwardGatepass(req, res, next) {
  try {
    const gatepass = await gatepassService.generateGatepassForInward(req.params.id, req.user);
    res.status(201).json({ success: true, data: gatepass });
  } catch (err) {
    if (err.message === 'Gatepass already generated for this request') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

async function downloadGatepassPdf(req, res, next) {
  try {
    const gatepass = await gatepassService.getGatepass(req.params.id);
    if (!gatepass.pdf_path) {
      return res.status(404).json({ success: false, message: 'PDF not available' });
    }

    res.download(gatepass.pdf_path);
  } catch (err) {
    next(err);
  }
}

async function verifyGatepass(req, res, next) {
  try {
    const gatepass = await securityService.verifyGatepass(
      req.params.id,
      req.user,
      req.body.remarks || '',
      req.body.attachment_path || null,
      req.body.load_quantity || null
    );
    res.json({ success: true, data: gatepass });
  } catch (err) {
    next(err);
  }
}

async function markGatepassEntry(req, res, next) {
  try {
    const gatepass = await securityService.markGatepassEntry(req.params.id, req.user, req.body.remarks || '');
    res.json({ success: true, data: gatepass });
  } catch (err) {
    next(err);
  }
}

async function markGatepassExit(req, res, next) {
  try {
    const gatepass = await securityService.markGatepassExit(req.params.id, req.user, req.body.remarks || '');
    res.json({ success: true, data: gatepass });
  } catch (err) {
    next(err);
  }
}

async function listGatepasses(req, res, next) {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const vendorId = req.user.vendorId || req.user.vendor_id;
    const userRole = req.user.role || req.user.role_name;
    const result = await gatepassService.listGatepasses({ page, limit, search, vendorId, userRole });
    res.json({ success: true, data: result.data, pagination: { total: result.total, page: Number(page), limit: Number(limit) } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  generateOutwardGatepass,
  generateInwardGatepass,
  getGatepass,
  downloadGatepassPdf,
  verifyGatepass,
  markGatepassEntry,
  markGatepassExit,
  listGatepasses,
};
