const userModel = require('../models/user.model');
const logger = require('../utils/logger');
const authService = require('../services/auth.service');
const pool = require('../config/database');

async function listUsers(req, res, next) {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const result = await userModel.getUsers({ search, page, limit });
    res.json({ success: true, data: result.data, total: result.total });
  } catch (err) {
    logger.error('listUsers failed: %o', err);
    next(err);
  }
}

async function getUser(req, res, next) {
  try {
    const user = await userModel.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    // Remove password hash from response
    delete user.password_hash;
    res.json({ success: true, data: user });
  } catch (err) {
    logger.error('getUser failed: %o', err);
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    const { username, email, full_name, role_id, vendor_id, is_active, status, phone } = req.body;
    
    // Only Admin can update another user's role or status, or link user to vendor
    if (req.user.role !== 'Admin' && req.user.id !== Number(req.params.id)) {
      return res.status(403).json({ success: false, message: 'Forbidden: you can only update your own profile' });
    }

    const payload = {};
    if (username !== undefined) payload.username = username;
    if (email !== undefined) payload.email = email;
    if (full_name !== undefined) payload.full_name = full_name;
    if (phone !== undefined) payload.phone = phone;

    let finalIsActive = is_active;
    if (status !== undefined) {
      finalIsActive = status === 'active' ? 1 : 0;
    }

    if (req.user.role === 'Admin') {
      if (role_id !== undefined) payload.role_id = role_id;
      if (vendor_id !== undefined) payload.vendor_id = vendor_id;
      if (finalIsActive !== undefined) payload.is_active = finalIsActive;
    }

    const updated = await userModel.updateUser(req.params.id, payload);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'User not found or no changes made' });
    }
    
    res.json({ success: true, message: 'User updated successfully', data: { id: updated } });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Username or email already exists' });
    }
    logger.error('updateUser failed: %o', err);
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const deleted = await userModel.deleteUser(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, message: 'User deactivated successfully' });
  } catch (err) {
    logger.error('deleteUser failed: %o', err);
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { username, email, password, role, role_id, full_name } = req.body;
    if (!username || !email || !password || (!role && !role_id)) {
      return res.status(400).json({ success: false, message: 'username, email, password, and role/role_id are required' });
    }

    let roleName = role;
    if (role_id) {
      const [roleRows] = await pool.query('SELECT name FROM roles WHERE id = ? LIMIT 1', [role_id]);
      if (!roleRows || !roleRows.length) {
        return res.status(400).json({ success: false, message: 'Invalid role_id' });
      }
      roleName = roleRows[0].name;
    }

    await authService.registerUser({
      username,
      email,
      password,
      role: roleName,
      full_name,
      createdBy: req.user,
    });

    res.status(201).json({ success: true, message: 'User created successfully' });
  } catch (err) {
    if (err.code === 'EMAIL_EXISTS') {
      return res.status(400).json({ success: false, message: err.message });
    }
    logger.error('createUser failed: %o', err);
    next(err);
  }
}

module.exports = {
  listUsers,
  getUser,
  updateUser,
  deleteUser,
  createUser,
};
