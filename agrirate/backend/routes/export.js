const express = require('express');
const router = express.Router();
const PriceReport = require('../models/PriceReport');
const Alert = require('../models/Alert');
const { verifyToken, requireRole } = require('../middleware/auth');

// GET /api/export/csv
router.get('/csv', verifyToken, requireRole('admin', 'officer'), async (req, res, next) => {
  try {
    const { from, to, mandal } = req.query;
    const filter = { district: 'Guntur' };
    if (mandal) filter.mandal = mandal;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to)   filter.createdAt.$lte = new Date(to);
    }

    const reports = await PriceReport.find(filter).sort({ createdAt: -1 });

    const headers = ['ID','Farmer Name','Mandal','Village','Crop','Quantity(q)','Price Received','MSP Price','Buyer','Sale Date','Compliance','Verified'];
    const rows = reports.map(r => [
      r._id, r.farmerName, r.mandal, r.village, r.crop,
      r.quantity, r.priceReceived, r.mspPrice,
      r.buyerType, new Date(r.saleDate).toLocaleDateString('en-IN'),
      r.compliance, r.verified ? 'Yes' : 'No',
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=guntur_agrirate_${Date.now()}.csv`);
    res.send(csv);
  } catch (err) {
    next(err);
  }
});

// GET /api/export/pdf  (simple text-based PDF)
router.get('/pdf', verifyToken, requireRole('admin', 'officer'), async (req, res, next) => {
  try {
    const PDFDocument = require('pdfkit');
    const { from, to, mandal, type = 'summary' } = req.query;

    const filter = { district: 'Guntur' };
    if (mandal) filter.mandal = mandal;

    const reports = await PriceReport.find(filter).sort({ createdAt: -1 }).limit(100);
    const alerts  = await Alert.find({ district: 'Guntur', severity: 'critical' }).limit(50);

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=agrirate_guntur_${type}_${Date.now()}.pdf`);
    doc.pipe(res);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('AgriRate — Guntur District', { align: 'center' });
    doc.fontSize(12).font('Helvetica').text('Andhra Pradesh MSP Compliance Report', { align: 'center' });
    doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString('en-IN')}  |  Type: ${type.toUpperCase()}`, { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // Summary stats
    const belowMSP = reports.filter(r => r.compliance !== 'compliant').length;
    doc.fontSize(14).font('Helvetica-Bold').text('Summary Statistics');
    doc.moveDown(0.5);
    doc.fontSize(11).font('Helvetica');
    doc.text(`Total Reports: ${reports.length}`);
    doc.text(`Below MSP: ${belowMSP} (${reports.length ? Math.round((belowMSP/reports.length)*100) : 0}%)`);
    doc.text(`Critical Alerts: ${alerts.length}`);
    doc.text(`District: Guntur | State: Andhra Pradesh`);
    doc.moveDown();

    if (type !== 'summary') {
      doc.fontSize(14).font('Helvetica-Bold').text('Price Reports');
      doc.moveDown(0.5);
      reports.slice(0, 30).forEach(r => {
        doc.fontSize(9).font('Helvetica').text(
          `${r.farmerName} | ${r.mandal} | ${r.crop} | ₹${r.priceReceived} (MSP: ₹${r.mspPrice}) | ${r.compliance.toUpperCase()}`
        );
      });
    }

    doc.end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
