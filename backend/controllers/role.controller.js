const roleModel = require('../models/role.model');
const logger = require('../utils/logger');

async function listRoles(req, res, next) {
  try {
    const roles = await roleModel.getRoles();
    res.json(roles); // The user requested plain array or success wrapped? Plain array in: [ { "id": 1, "name": "Admin" } ]
  } catch (err) {
    logger.error('listRoles failed: %o', err);
    next(err);
  }
}

async function getRole(req, res, next) {
  try {
    const role = await roleModel.getRoleById(req.params.id);
    if (!role) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.json(role);
  } catch (err) {
    logger.error('getRole failed: %o', err);
    next(err);
  }
}

async function createRole(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Role name is required' });
    }
    const roleId = await roleModel.createRole({ name, description });
    res.status(201).json({ success: true, data: { id: roleId, name, description } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Role name already exists' });
    }
    logger.error('createRole failed: %o', err);
    next(err);
  }
}

async function updateRole(req, res, next) {
  try {
    const { name, description } = req.body;
    const updated = await roleModel.updateRole(req.params.id, { name, description });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Role not found or no changes made' });
    }
    res.json({ success: true, message: 'Role updated successfully', data: { id: updated, name } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Role name already exists' });
    }
    logger.error('updateRole failed: %o', err);
    next(err);
  }
}

async function deleteRole(req, res, next) {
  try {
    const deleted = await roleModel.deleteRole(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Role not found' });
    }
    res.json({ success: true, message: 'Role deleted successfully' });
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED' || err.errno === 1451) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete role because it is currently assigned to one or more users'
      });
    }
    logger.error('deleteRole failed: %o', err);
    next(err);
  }
}

module.exports = {
  listRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
};
