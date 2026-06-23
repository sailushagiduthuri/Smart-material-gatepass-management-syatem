const bcrypt = require('bcrypt');
const userModel = require('../models/user.model');
const logger = require('../utils/logger');

async function getProfile(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.full_name || '',
        username: user.username || '',
        email: user.email || '',
        role: user.role_name || '',
        department: user.department || null,
        two_factor_enabled: user.two_factor_enabled || 0,
      }
    });
  } catch (err) {
    logger.error('getProfile failed: %o', err);
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { name, email, department } = req.body;
    const payload = {};
    if (name !== undefined) payload.full_name = name;
    if (email !== undefined) payload.email = email;
    if (department !== undefined) payload.department = department;

    if (!Object.keys(payload).length) {
      return res.status(400).json({ success: false, message: 'No profile fields provided to update' });
    }

    const updated = await userModel.updateUser(req.user.id, payload);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Profile not found or no changes made' });
    }
    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    logger.error('updateProfile failed: %o', err);
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'currentPassword and newPassword are required' });
    }

    const user = await userModel.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const match = await bcrypt.compare(currentPassword, user.password_hash);
    if (!match) {
      return res.status(400).json({ success: false, message: 'Incorrect current password' });
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await userModel.updatePassword(req.user.id, newHash);

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (err) {
    logger.error('changePassword failed: %o', err);
    next(err);
  }
}

async function enable2FA(req, res, next) {
  try {
    await userModel.updateUser(req.user.id, { two_factor_enabled: 1 });
    res.json({
      success: true,
      message: '2FA enabled'
    });
  } catch (err) {
    logger.error('enable2FA failed: %o', err);
    next(err);
  }
}

async function disable2FA(req, res, next) {
  try {
    await userModel.updateUser(req.user.id, { two_factor_enabled: 0 });
    res.json({
      success: true,
      message: '2FA disabled'
    });
  } catch (err) {
    logger.error('disable2FA failed: %o', err);
    next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  enable2FA,
  disable2FA,
};
