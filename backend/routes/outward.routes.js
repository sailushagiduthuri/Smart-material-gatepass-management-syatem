const express = require('express');
const { body } = require('express-validator');
const { authenticateToken, authorizeRoles } = require('../middleware/auth.middleware');
const outwardController = require('../controllers/outward.controller');
const outwardApprovalController = require('../controllers/outwardApproval.controller');

const router = express.Router();

const createValidation = [
  body('vendor_id').isInt({ gt: 0 }).withMessage('Vendor is required'),
  body('material_name').notEmpty().withMessage('Material name is required'),
  body('material_code').notEmpty().withMessage('Material code is required'),
  body('quantity').isFloat({ gt: 0 }).withMessage('Quantity must be greater than zero'),
  body('unit').optional().isString().trim().withMessage('Unit must be a string'),
  body('purpose').notEmpty().withMessage('Purpose is required'),
  body('vehicle_number').notEmpty().withMessage('Vehicle number is required'),
  body('expected_return_date').optional().isISO8601().toDate().withMessage('Return date must be valid'),
  body('attachment_path').optional().isString().trim().withMessage('Attachment path must be a string'),
];

const actionValidation = [
  body('comment').optional().isString().trim().isLength({ max: 500 }).withMessage('Comment must be 500 characters or less'),
];

router.use(authenticateToken);
router.post('/', authorizeRoles('Vendor'), createValidation, outwardController.createOutwardRequest);
router.get('/', authorizeRoles('Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer'), outwardController.listOutwardRequests);
router.get('/:id', authorizeRoles('Admin', 'Vendor', 'OS Executive', 'Section Head', 'Security Officer'), outwardController.getOutwardRequest);
router.post('/:id/recommend', authorizeRoles('OS Executive'), actionValidation, outwardApprovalController.recommendOutwardRequest);
router.post('/:id/approve', authorizeRoles('Section Head'), actionValidation, outwardApprovalController.approveOutwardRequest);
router.post('/:id/reject', authorizeRoles('OS Executive', 'Section Head'), actionValidation, outwardApprovalController.rejectOutwardRequest);

module.exports = router;
