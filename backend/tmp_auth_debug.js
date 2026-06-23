const auth = require('./services/auth.service');
const jwt = require('jsonwebtoken');
const config = require('./config');

(async () => {
  try {
    const user = await auth.authenticateUser('admin', 'admin123');
    console.log('user =', JSON.stringify(user, null, 2));
    if (!user) {
      console.log('No user found or invalid password');
      return;
    }
    const token = auth.generateToken(user);
    console.log('token =', token);
    const decoded = jwt.verify(token, config.jwt.secret);
    console.log('decoded =', JSON.stringify(decoded, null, 2));
  } catch (err) {
    console.error('ERROR:', err && err.message ? err.message : err);
    process.exit(1);
  }
})();
