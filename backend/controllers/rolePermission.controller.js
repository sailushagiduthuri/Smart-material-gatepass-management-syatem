const rolePermissionModel = require('../models/rolePermission.model');
const logger = require('../utils/logger');

async function listRolePermissions(req, res, next) {
  try {
    const list = await rolePermissionModel.getRolePermissions();
    // Normalise to match: [ { "role": "Security Officer", "permission": "verify_gatepass" } ]
    const normalised = list.map(item => ({
      id: item.id,
      role: item.role,
      permission: item.permission,
      role_id: item.role_id,
      permission_id: item.permission_id
    }));
    res.json(normalised);
  } catch (err) {
    logger.error('listRolePermissions failed: %o', err);
    next(err);
  }
}

async function assignPermission(req, res, next) {
  try {
    const { role_id, permission_id } = req.body;
    if (!role_id || !permission_id) {
      return res.status(400).json({ success: false, message: 'role_id and permission_id are required' });
    }
    const id = await rolePermissionModel.assignPermissionToRole({ role_id, permission_id });
    res.status(201).json({ success: true, data: { id, role_id, permission_id } });
  } catch (err) {
    logger.error('assignPermission failed: %o', err);
    next(err);
  }
}

async function removePermission(req, res, next) {
  try {
    const deleted = await rolePermissionModel.removePermissionFromRole(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Role permission link not found' });
    }
    res.json({ success: true, message: 'Role permission association removed successfully' });
  } catch (err) {
    logger.error('removePermission failed: %o', err);
    next(err);
  }
}

module.exports = {
  listRolePermissions,
  assignPermission,
  removePermission,
};
