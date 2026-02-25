const express = require('express');
const router = express.Router();
const { getMSP } = require('../controllers/mspController');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, getMSP);

module.exports = router;
