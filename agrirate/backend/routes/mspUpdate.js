const express = require('express');
const router = express.Router();
const mspUpdateService = require('../services/mspUpdateService');
const MSP = require('../models/MSP');

// GET /api/msp-update/status - Get MSP update status
router.get('/status', async (req, res, next) => {
  try {
    const status = await mspUpdateService.getMSPStatus();
    res.json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
});

// POST /api/msp-update/refresh - Manual MSP update trigger
router.post('/refresh', async (req, res, next) => {
  try {
    const result = await mspUpdateService.updateMSPPrices();
    res.json({ 
      success: result.success, 
      message: result.success ? 'MSP prices updated successfully' : 'MSP update failed',
      data: result 
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/msp-update/manual - Manual MSP price updates
router.post('/manual', async (req, res, next) => {
  try {
    const { cropUpdates } = req.body;
    
    if (!cropUpdates || !Array.isArray(cropUpdates)) {
      return res.status(400).json({ 
        success: false, 
        message: 'cropUpdates array is required' 
      });
    }

    // Validate each update
    for (const update of cropUpdates) {
      if (!update.cropName || !update.mspPrice) {
        return res.status(400).json({ 
          success: false, 
          message: 'Each update must include cropName and mspPrice' 
        });
      }
      
      if (update.mspPrice <= 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'MSP price must be greater than 0' 
        });
      }
    }

    const result = await mspUpdateService.manualUpdate(cropUpdates);
    res.json({ 
      success: result.success, 
      message: result.message,
      data: result 
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/msp-update/history - Get MSP update history
router.get('/history', async (req, res, next) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    
    const history = await MSP.find()
      .select('cropName mspPrice year updatedAt source')
      .sort({ updatedAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await MSP.countDocuments();
    
    res.json({
      success: true,
      data: {
        history,
        pagination: {
          current: Number(page),
          limit: Number(limit),
          total,
          pages: Math.ceil(total / Number(limit))
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
