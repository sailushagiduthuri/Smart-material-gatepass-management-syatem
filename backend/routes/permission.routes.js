const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const permissionController = require('../controllers/permission.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', permissionController.listPermissions);
router.get('/:id', permissionController.getPermission);
router.post('/', authorizeRoles('Admin'), permissionController.createPermission);
router.put('/:id', authorizeRoles('Admin'), permissionController.updatePermission);
router.delete('/:id', authorizeRoles('Admin'), permissionController.deletePermission);

module.exports = router;
