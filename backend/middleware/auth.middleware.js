const jwt = require('jsonwebtoken');
const config = require('../config');

function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  console.log('[JWT_DEBUG] authenticateToken - Authorization header received:', authHeader.substring(0, 50) + '...');
  
  const token = authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
  console.log('[JWT_DEBUG] authenticateToken - token extracted, length:', token ? token.length : 'null');
  console.log('[JWT_DEBUG] authenticateToken - token:', token ? token.substring(0, 50) + '...' : 'null');

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication token required' });
  }

  console.log('[JWT_DEBUG] authenticateToken - JWT_SECRET from config:', config.jwt.secret);
  
  jwt.verify(token, config.jwt.secret, (err, decoded) => {
    if (err) {
      console.log('[JWT_DEBUG] authenticateToken - verify error:', err.message);
      console.log('[JWT_DEBUG] authenticateToken - full error:', JSON.stringify({name: err.name, message: err.message}));
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    console.log('[JWT_DEBUG] authenticateToken - token verified successfully, decoded:', JSON.stringify(decoded));
    const user = {
      ...decoded,
      role: decoded.role || decoded.role_name,
      role_name: decoded.role_name || decoded.role,
    };
    req.user = user;
    next();
  });
}

function authorizeRoles(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map(r => String(r).toLowerCase());
  return (req, res, next) => {
    const userRoleRaw = req.user ? (req.user.role || req.user.role_name) : null;
    const userRole = userRoleRaw ? String(userRoleRaw).toLowerCase() : null;
    const userRoleId = req.user && typeof req.user.role_id !== 'undefined' ? Number(req.user.role_id) : null;
    console.log('[AUTH_DEBUG] authorizeRoles - path:', req.path, 'allowedRoles:', allowedRoles, 'req.user:', JSON.stringify(req.user), 'userRole:', userRoleRaw, 'userRoleId:', userRoleId);

    const roleMatch = userRole && normalizedAllowed.includes(userRole);
    const idMatch = userRoleId !== null && normalizedAllowed.includes(String(userRoleId).toLowerCase());

    if (!roleMatch && !idMatch) {
      console.log('[AUTH_DEBUG] authorizeRoles - FORBIDDEN - userRole:', userRoleRaw, 'userRoleId:', userRoleId, 'allowed:', allowedRoles);
      return res.status(403).json({ success: false, message: 'Forbidden: insufficient privileges' });
    }

    next();
  };
}

module.exports = { authenticateToken, authorizeRoles };
