const express = require('express');
const { body } = require('express-validator');
const { login, register, logout } = require('../controllers/auth.controller');
const { authenticateToken } = require('../middleware/auth.middleware');

const router = express.Router();

const registerValidation = [
	body('username').notEmpty().withMessage('Username is required'),
	body('email').isEmail().withMessage('Valid email is required'),
	body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
	body('role').notEmpty().withMessage('Role is required'),
];

router.post('/login', login);
router.post('/register', registerValidation, register);
router.post('/logout', authenticateToken, logout);

module.exports = router;
