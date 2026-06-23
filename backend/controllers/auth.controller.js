const { validationResult } = require('express-validator');
const logger = require('../utils/logger');
const authService = require('../services/auth.service');

async function login(req, res, next) {
  try {
    const { username, password } = req.body;
    logger.info('Login attempt received for username=%s', username);

    if (!username || !password) {
      logger.info('Login failed: missing credentials username=%s', username);
      return res.status(400).json({ success: false, message: 'Username and password are required' });
    }

    const user = await authService.authenticateUser(username, password);
    if (!user) {
      logger.info('Login failed: invalid credentials or inactive account for username=%s', username);
      return res.status(401).json({ success: false, message: 'Invalid credentials or inactive account' });
    }

    logger.info('Login succeeded for username=%s role=%s', user.username, user.role_name);
    const token = authService.generateToken(user);
    res.json({
      success: true,
      data: {
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.full_name,
          role: user.role_name,
          vendorId: user.vendor_id,
        },
      },
    });
  } catch (err) {
    next(err);
  }
}

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { username, email, password, role } = req.body;

    // Try to read Authorization header to allow Admin-created users
    let createdBy = null;
    try {
      const authHeader = req.headers.authorization || '';
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const jwt = require('jsonwebtoken');
        const config = require('../config');
        const decoded = jwt.verify(token, config.jwt.secret);
        if (decoded && decoded.role === 'Admin') createdBy = decoded;
      }
    } catch (e) {
      // ignore token errors; treat as public registration
    }

    await authService.registerUser({ username, email, password, role, createdBy });

    res.status(201).json({ success: true, message: 'User registered successfully' });
  } catch (err) {
    if (err && err.code === 'EMAIL_EXISTS') {
      return res.status(400).json({ success: false, message: err.message });
    }
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    logger.info('User logout successful: id=%s username=%s', req.user ? req.user.id : 'unknown', req.user ? req.user.username : 'unknown');
    res.json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  register,
  logout,
};

