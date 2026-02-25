const User = require('../models/User');
const PriceReport = require('../models/PriceReport');

// GET /api/users  (admin only)
exports.getUsers = async (req, res, next) => {
  try {
    const users = await User.find({ district: 'Guntur' }).sort({ createdAt: -1 });

    // Add report count for each user
    const usersWithCounts = await Promise.all(
      users.map(async (u) => {
        const reportCount = await PriceReport.countDocuments({ createdBy: u._id });
        return { ...u.toObject(), reportCount };
      })
    );

    res.json({ success: true, data: usersWithCounts });
  } catch (err) {
    next(err);
  }
};

// POST /api/users  (admin only)
exports.createUser = async (req, res, next) => {
  try {
    const { fullName, username, email, password, role, mandal } = req.body;

    const existing = await User.findOne({ $or: [{ username }, { email }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Username or email already exists.' });
    }

    const user = await User.create({
      fullName, username, email,
      password: password || 'agrirate123',
      role: role || 'volunteer',
      district: 'Guntur',
      state: 'Andhra Pradesh',
      mandal,
    });

    user.password = undefined;
    res.status(201).json({ success: true, message: 'User created.', data: user });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/users/:id/role  (admin only)
exports.updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'officer', 'volunteer'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role.' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'Role updated.', data: user });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/users/:id  (admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account.' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    next(err);
  }
};
