const Alert = require('../models/Alert');

const createAlertIfNeeded = async (report) => {
  const { priceReceived, mspPrice, crop, mandal, farmerName, _id } = report;

  if (!mspPrice || mspPrice === 0) return;

  const ratio = priceReceived / mspPrice;
  const discrepancyPercent = Math.round((1 - ratio) * 100);

  let severity = null;
  if (ratio < 0.85) severity = 'critical';
  else if (ratio < 0.95) severity = 'warning';

  if (!severity) return; // Price is fine, no alert needed

  await Alert.create({
    reportId: _id,
    crop,
    mandal,
    district: 'Guntur',
    farmerName,
    mspPrice,
    actualPrice: priceReceived,
    discrepancyPercent,
    severity,
    status: 'new',
  });

  console.log(`🚨 Alert created: ${severity.toUpperCase()} — ${crop} in ${mandal} by ${farmerName}`);
};

module.exports = { createAlertIfNeeded };
