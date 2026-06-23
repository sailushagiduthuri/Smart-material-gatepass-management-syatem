const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const rolePermissionController = require('../controllers/rolePermission.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', rolePermissionController.listRolePermissions);
router.post('/', authorizeRoles('Admin'), rolePermissionController.assignPermission);
router.delete('/:id', authorizeRoles('Admin'), rolePermissionController.removePermission);

module.exports = router;
