const Alert = require('../models/Alert');

// GET /api/alerts
exports.getAlerts = async (req, res, next) => {
  try {
    const { severity, status, page = 1, limit = 20 } = req.query;
    const filter = { district: 'Guntur' };
    if (severity) filter.severity = severity;
    if (status)   filter.status = status;

    const total = await Alert.countDocuments(filter);
    const alerts = await Alert.find(filter)
      .populate('reportId', 'farmerName crop mandal priceReceived mspPrice')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: alerts,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/alerts/:id
exports.updateAlert = async (req, res, next) => {
  try {
    const { status } = req.body;
    const update = { status };

    if (status === 'acknowledged') update.acknowledgedBy = req.user._id;
    if (status === 'resolved')     update.resolvedBy = req.user._id;

    const alert = await Alert.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found.' });

    res.json({ success: true, message: 'Alert updated.', data: alert });
  } catch (err) {
    next(err);
  }
};
