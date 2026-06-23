const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');
const userModel = require('../models/user.model');
const pool = require('../config/database');

async function authenticateUser(username, password) {
  logger.info('authenticateUser: username received=%s', username);
  const user = await userModel.findByUsername(username);
  if (!user) {
    logger.info('authenticateUser: user not found for username=%s', username);
    return null;
  }

  logger.info('authenticateUser: user found id=%s is_active=%s stored_password=%s', user.id, user.is_active, user.password_hash);
  if (!user.is_active) {
    logger.info('authenticateUser: inactive account for username=%s', username);
    return null;
  }

  const match = await bcrypt.compare(password, user.password_hash);
  logger.info('authenticateUser: bcrypt.compare result for username=%s = %s', username, match);
  if (!match) {
    logger.info('authenticateUser: invalid password for username=%s', username);
    return null;
  }

  return user;
}

function generateToken(user) {
  const payload = {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role_name,
    role_name: user.role_name,
    vendorId: user.vendor_id,
  };

  console.log('[JWT_DEBUG] generateToken - JWT_SECRET from config:', config.jwt.secret);
  console.log('[JWT_DEBUG] generateToken - expiresIn:', config.jwt.expiresIn);
  console.log('[JWT_DEBUG] generateToken - payload:', JSON.stringify(payload));
  
  const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
  
  console.log('[JWT_DEBUG] generateToken - token generated, length:', token.length);
  console.log('[JWT_DEBUG] generateToken - token:', token);
  
  return token;
}

async function registerUser({ username, email, password, role, full_name, createdBy = null }) {
  // validate uniqueness
  const existing = await userModel.findByUsername(email || username);
  if (existing) {
    const err = new Error('Email or username already exists');
    err.code = 'EMAIL_EXISTS';
    throw err;
  }

  // find role id
  const [roleRows] = await pool.execute('SELECT id, name FROM roles WHERE name = ? LIMIT 1', [role]);
  if (!roleRows || !roleRows.length) {
    throw new Error('Invalid role');
  }
  const roleId = roleRows[0].id;

  // only allow non-admin registration for Vendor without authentication
  if (!createdBy && roleRows[0].name !== 'Vendor') {
    throw new Error('Only Vendor self-registration is allowed without authentication');
  }

  const password_hash = await bcrypt.hash(password, 10);

  await userModel.createUser({
    role_id: roleId,
    vendor_id: null,
    username,
    email,
    password_hash,
    full_name: full_name || username,
    phone: null,
    is_active: 1
  });
  return true;
}

module.exports = {
  authenticateUser,
  generateToken,
  registerUser,
};

