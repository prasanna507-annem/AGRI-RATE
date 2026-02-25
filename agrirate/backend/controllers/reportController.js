const PriceReport = require('../models/PriceReport');
const MSP = require('../models/MSP');
const { createAlertIfNeeded } = require('../services/alertService');

// POST /api/reports
exports.createReport = async (req, res, next) => {
  try {
    const { farmerName, village, mandal, crop, quantity, priceReceived, buyerType, saleDate, location, notes, farmerPhone } = req.body;

    // Get current MSP for this crop (try current year first, then fallback)
    const currentYear = new Date().getFullYear();
    const year = `${currentYear}-${currentYear + 1}`;
    
    let mspEntry = await MSP.findOne({ cropName: crop, year });
    if (!mspEntry) {
      // Fallback to previous year if current year not found
      const fallbackYear = `${currentYear - 1}-${currentYear}`;
      mspEntry = await MSP.findOne({ cropName: crop, year: fallbackYear });
    }
    if (!mspEntry) {
      // Final fallback - try any year
      mspEntry = await MSP.findOne({ cropName: crop }).sort({ year: -1 });
    }
    
    if (!mspEntry) {
      return res.status(400).json({ success: false, message: `MSP not found for crop: ${crop}. Please ensure MSP data is populated for the current year.` });
    }

    // Calculate compliance
    const ratio = priceReceived / mspEntry.mspPrice;
    let compliance = 'compliant';
    if (ratio < 0.85) compliance = 'critical';
    else if (ratio < 0.95) compliance = 'warning';

    const report = await PriceReport.create({
      farmerName, village, mandal,
      district: 'Guntur',
      state: 'Andhra Pradesh',
      crop,
      season: mspEntry.season,
      quantity,
      priceReceived,
      mspPrice: mspEntry.mspPrice,
      buyerType,
      saleDate: new Date(saleDate),
      compliance,
      location: location || { type: 'Point', coordinates: [80.4365, 16.3067] },
      createdBy: req.user._id,
      notes,
      farmerPhone,
    });

    // Auto-generate alert if price is below MSP threshold
    await createAlertIfNeeded(report);

    res.status(201).json({ success: true, message: 'Report submitted successfully.', data: report });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports
exports.getReports = async (req, res, next) => {
  try {
    const { crop, mandal, buyerType, compliance, search, page = 1, limit = 10 } = req.query;

    const filter = { district: 'Guntur' };
    if (crop)       filter.crop = crop;
    if (mandal)     filter.mandal = mandal;
    if (buyerType)  filter.buyerType = buyerType;
    if (compliance) filter.compliance = compliance;

    // Volunteers can only see their own reports
    if (req.user.role === 'volunteer') filter.createdBy = req.user._id;

    if (search) {
      filter.$or = [
        { farmerName: { $regex: search, $options: 'i' } },
        { village:    { $regex: search, $options: 'i' } },
        { mandal:     { $regex: search, $options: 'i' } },
      ];
    }

    const total = await PriceReport.countDocuments(filter);
    const reports = await PriceReport.find(filter)
      .populate('createdBy', 'fullName username')
      .populate('verifiedBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: reports,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/:id
exports.getReport = async (req, res, next) => {
  try {
    const report = await PriceReport.findById(req.params.id)
      .populate('createdBy', 'fullName username')
      .populate('verifiedBy', 'fullName');

    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/reports/verify/:id  (officer/admin)
exports.verifyReport = async (req, res, next) => {
  try {
    const report = await PriceReport.findByIdAndUpdate(
      req.params.id,
      { verified: true, verifiedBy: req.user._id, verifiedAt: new Date() },
      { new: true }
    );
    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    res.json({ success: true, message: 'Report verified.', data: report });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/reports/:id  (admin only)
exports.deleteReport = async (req, res, next) => {
  try {
    const report = await PriceReport.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
    res.json({ success: true, message: 'Report deleted.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/reports/stats  (dashboard numbers)
exports.getStats = async (req, res, next) => {
  try {
    const total     = await PriceReport.countDocuments({ district: 'Guntur' });
    const belowMSP  = await PriceReport.countDocuments({ district: 'Guntur', compliance: { $in: ['warning', 'critical'] } });
    const critical  = await PriceReport.countDocuments({ district: 'Guntur', compliance: 'critical' });
    const verified  = await PriceReport.countDocuments({ district: 'Guntur', verified: true });

    // Monthly trend last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthly = await PriceReport.aggregate([
      { $match: { district: 'Guntur', createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({ success: true, data: { total, belowMSP, critical, verified, monthly } });
  } catch (err) {
    next(err);
  }
};
