const express = require('express');
const { body } = require('express-validator');
const vendorController = require('../controllers/vendor.controller');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');

const router = express.Router();

const createVendorValidation = [
  body('code').notEmpty().withMessage('Vendor code is required'),
  body('name').notEmpty().withMessage('Vendor name is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('status').optional().isIn(['pending', 'approved', 'rejected', 'inactive']).withMessage('Invalid status'),
];

const updateVendorValidation = [
  body('code').optional().notEmpty().withMessage('Vendor code is required'),
  body('name').optional().notEmpty().withMessage('Vendor name is required'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('status').optional().isIn(['pending', 'approved', 'rejected', 'inactive']).withMessage('Invalid status'),
];

router.use(authenticateToken);
router.get('/', authorizeRoles('Admin', 'OS Executive', 'Section Head', 'Vendor'), vendorController.listVendors);
router.get('/:id', authorizeRoles('Admin', 'OS Executive', 'Section Head', 'Vendor'), vendorController.getVendor);
router.post('/', authorizeRoles('Admin'), createVendorValidation, vendorController.createVendor);
router.put('/:id', authorizeRoles('Admin'), updateVendorValidation, vendorController.updateVendor);
router.delete('/:id', authorizeRoles('Admin'), vendorController.deleteVendor);

module.exports = router;
