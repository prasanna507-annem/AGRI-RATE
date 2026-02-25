// routes/auth.js
const express = require('express');
const router = express.Router();
const { login, register, getMe, logout } = require('../controllers/authController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.post('/login',    login);
router.post('/register', register);
router.get('/me',        verifyToken, getMe);
router.post('/logout',   verifyToken, logout);

module.exports = router;
