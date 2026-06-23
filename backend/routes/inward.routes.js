const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const inwardController = require('../controllers/inward.controller');
const inwardApprovalController = require('../controllers/inwardApproval.controller');

const router = express.Router();

const createValidation = [
  body('vendor_id').isInt({ gt: 0 }).withMessage('Vendor is required'),
  body('material_name').notEmpty().withMessage('Material name is required'),
  body('material_code').optional().notEmpty().withMessage('Material code cannot be empty'),
  body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be greater than zero'),
  body('vehicle_number').notEmpty().withMessage('Vehicle number is required'),
  body('return_date').optional().isISO8601().toDate().withMessage('Return date must be valid'),
];

const actionValidation = [
  body('comment').optional().isString().trim().isLength({ max: 500 }).withMessage('Comment must be 500 characters or less'),
];

router.use(authenticateToken);
router.post('/', authorizeRoles('Vendor'), createValidation, inwardController.createInwardRequest);
router.get('/', authorizeRoles('Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer'), inwardController.listInwardRequests);
router.get('/:id', authorizeRoles('Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer'), inwardController.getInwardRequest);
router.post('/:id/recommend', authorizeRoles('Admin', 'OS Executive'), actionValidation, inwardApprovalController.recommendInwardRequest);
router.post('/:id/approve', authorizeRoles('Section Head'), actionValidation, inwardApprovalController.approveInwardRequest);
router.post('/:id/reject', authorizeRoles('OS Executive', 'Section Head'), actionValidation, inwardApprovalController.rejectInwardRequest);

module.exports = router;
