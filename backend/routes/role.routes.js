const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const roleController = require('../controllers/role.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', roleController.listRoles);
router.get('/:id', roleController.getRole);
router.post('/', authorizeRoles('Admin'), roleController.createRole);
router.put('/:id', authorizeRoles('Admin'), roleController.updateRole);
router.delete('/:id', authorizeRoles('Admin'), roleController.deleteRole);

module.exports = router;
