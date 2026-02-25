const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  reportId:          { type: mongoose.Schema.Types.ObjectId, ref: 'PriceReport', required: true },
  crop:              { type: String, required: true },
  mandal:            { type: String, required: true },
  district:          { type: String, default: 'Guntur' },
  farmerName:        { type: String, required: true },
  mspPrice:          { type: Number, required: true },
  actualPrice:       { type: Number, required: true },
  discrepancyPercent:{ type: Number, required: true },
  severity:          { type: String, enum: ['critical', 'warning'], required: true },
  status:            { type: String, enum: ['new', 'acknowledged', 'resolved'], default: 'new' },
  acknowledgedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolvedBy:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

alertSchema.index({ severity: 1 });
alertSchema.index({ status: 1 });
alertSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);
