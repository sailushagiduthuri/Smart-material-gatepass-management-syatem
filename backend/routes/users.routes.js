const express = require('express');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const userController = require('../controllers/user.controller');

const router = express.Router();

router.use(authenticateToken);

router.get('/', authorizeRoles('Admin'), userController.listUsers);
router.post('/', authorizeRoles('Admin'), userController.createUser);
router.get('/:id', userController.getUser);
router.put('/:id', userController.updateUser);
router.delete('/:id', authorizeRoles('Admin'), userController.deleteUser);

module.exports = router;
