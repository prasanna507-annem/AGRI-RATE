const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateRole, deleteUser } = require('../controllers/userController');
const { verifyToken, requireRole } = require('../middleware/auth');

router.get('/',           verifyToken, requireRole('admin'), getUsers);
router.post('/',          verifyToken, requireRole('admin'), createUser);
router.patch('/:id/role', verifyToken, requireRole('admin'), updateRole);
router.delete('/:id',     verifyToken, requireRole('admin'), deleteUser);

module.exports = router;
