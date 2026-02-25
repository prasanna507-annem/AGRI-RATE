const MSP = require('../models/MSP');

// GET /api/msp
exports.getMSP = async (req, res, next) => {
  try {
    const { season, category, year } = req.query;
    const currentYear = new Date().getFullYear();
    const defaultYear = `${currentYear}-${currentYear + 1}`;
    
    const filter = { year: year || defaultYear };
    if (season)   filter.season = season;
    if (category) filter.category = category;

    const mspData = await MSP.find(filter).sort({ category: 1, cropName: 1 });
    res.json({ success: true, data: mspData, year: filter.year });
  } catch (err) {
    next(err);
  }
};
