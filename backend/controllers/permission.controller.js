const permissionModel = require('../models/permission.model');
const logger = require('../utils/logger');

async function listPermissions(req, res, next) {
  try {
    const permissions = await permissionModel.getPermissions();
    res.json(permissions); // Plain array return matching user's spec
  } catch (err) {
    logger.error('listPermissions failed: %o', err);
    next(err);
  }
}

async function getPermission(req, res, next) {
  try {
    const perm = await permissionModel.getPermissionById(req.params.id);
    if (!perm) {
      return res.status(404).json({ success: false, message: 'Permission not found' });
    }
    res.json(perm);
  } catch (err) {
    logger.error('getPermission failed: %o', err);
    next(err);
  }
}

async function createPermission(req, res, next) {
  try {
    const { permission_name, description } = req.body;
    if (!permission_name) {
      return res.status(400).json({ success: false, message: 'Permission name is required' });
    }
    const permId = await permissionModel.createPermission({ permission_name, description });
    res.status(201).json({ success: true, data: { id: permId, permission_name, description } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Permission name already exists' });
    }
    logger.error('createPermission failed: %o', err);
    next(err);
  }
}

async function updatePermission(req, res, next) {
  try {
    const { permission_name, description } = req.body;
    const updated = await permissionModel.updatePermission(req.params.id, { permission_name, description });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Permission not found or no changes made' });
    }
    res.json({ success: true, message: 'Permission updated successfully', data: { id: updated, permission_name } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Permission name already exists' });
    }
    logger.error('updatePermission failed: %o', err);
    next(err);
  }
}

async function deletePermission(req, res, next) {
  try {
    const deleted = await permissionModel.deletePermission(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Permission not found' });
    }
    res.json({ success: true, message: 'Permission deleted successfully' });
  } catch (err) {
    logger.error('deletePermission failed: %o', err);
    next(err);
  }
}

module.exports = {
  listPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission,
};
