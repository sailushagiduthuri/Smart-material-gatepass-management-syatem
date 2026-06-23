const outwardModel = require('../models/outward.model');
const inwardModel = require('../models/inward.model');

async function listPendingApprovals(req, res, next) {
  try {
    const role = req.user.role;
    let targetStatus = null;

    if (role === 'OS Executive') {
      targetStatus = 'pending';
    } else if (role === 'Section Head') {
      targetStatus = 'recommended';
    } else if (role === 'Admin') {
      targetStatus = 'all';
    } else {
      return res.json({ success: true, data: [] });
    }

    const [outwardRes, inwardRes] = await Promise.all([
      outwardModel.listOutwardRequests({ page: 1, limit: 1000 }),
      inwardModel.listInwardRequests({ page: 1, limit: 1000 }),
    ]);

    let outwardList = outwardRes.data;
    let inwardList = inwardRes.data;

    // Filter based on stage status
    if (targetStatus === 'pending') {
      outwardList = outwardList.filter(item => item.status === 'pending');
      inwardList = inwardList.filter(item => item.status === 'pending');
    } else if (targetStatus === 'recommended') {
      outwardList = outwardList.filter(item => item.status === 'recommended');
      inwardList = inwardList.filter(item => item.status === 'recommended');
    } else {
      // Admin sees both pending & recommended
      outwardList = outwardList.filter(item => item.status === 'pending' || item.status === 'recommended');
      inwardList = inwardList.filter(item => item.status === 'pending' || item.status === 'recommended');
    }

    const formattedOutward = outwardList.map(item => ({
      id: `outward-${item.id}`,
      reference_id: item.id,
      type: 'outward',
      title: `Outward: ${item.material_name}`,
      description: `Qty: ${item.quantity} ${item.unit || 'Nos'} - Purpose: ${item.purpose}`,
      created_by_name: item.created_by_name,
      status: item.status,
      priority: 'Normal',
    }));

    const formattedInward = inwardList.map(item => ({
      id: `inward-${item.id}`,
      reference_id: item.id,
      type: 'inward',
      title: `Inward: ${item.material_name}`,
      description: `Qty: ${item.quantity} ${item.unit || 'Nos'} - Ref GP: ${item.reference_gatepass_number || 'N/A'}`,
      created_by_name: item.created_by_name,
      status: item.status,
      priority: 'Normal',
    }));

    const merged = [...formattedOutward, ...formattedInward];
    res.json({ success: true, data: merged });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listPendingApprovals,
};
