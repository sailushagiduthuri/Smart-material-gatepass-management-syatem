try {
  const controller = require('../controllers/gatepass.controller');
  const auth = require('../middleware/auth.middleware');
  console.log('controller keys:', Object.keys(controller));
  console.log('auth keys:', Object.keys(auth));
  console.log('verifyGatepass type:', typeof controller.verifyGatepass);
  console.log('authorizeRoles type:', typeof auth.authorizeRoles);
} catch (e) {
  console.error('ERROR', e.stack);
}
