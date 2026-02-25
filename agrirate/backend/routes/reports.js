const express = require('express');
const router = express.Router();
const { createReport, getReports, getReport, verifyReport, deleteReport, getStats } = require('../controllers/reportController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/stats',        verifyToken, getStats);
router.get('/',             verifyToken, getReports);
router.post('/',            verifyToken, createReport);
router.get('/:id',          verifyToken, getReport);
router.patch('/verify/:id', verifyToken, requireRole('admin', 'officer'), verifyReport);
router.delete('/:id',       verifyToken, requireRole('admin'), deleteReport);

module.exports = router;
