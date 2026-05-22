const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

const { authMiddleware, adminCheck } = require('../middleware/auth');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google-login', authController.googleLogin);

router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', authMiddleware, authController.updateProfile);

router.get('/admin/dashboard', authMiddleware, adminCheck, authController.getAdminDashboard);

module.exports = router;