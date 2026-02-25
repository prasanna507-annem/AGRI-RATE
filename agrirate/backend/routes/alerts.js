// routes/alerts.js
const express = require('express');
const router = express.Router();
const { getAlerts, updateAlert } = require('../controllers/alertController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/',     verifyToken, requireRole('admin', 'officer'), getAlerts);
router.patch('/:id',verifyToken, requireRole('admin', 'officer'), updateAlert);

module.exports = router;
