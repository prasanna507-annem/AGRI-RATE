const mongoose = require('mongoose');

const priceReportSchema = new mongoose.Schema({
  farmerName:    { type: String, required: true, trim: true },
  farmerPhone:   { type: String },
  village:       { type: String, required: true },
  mandal:        { type: String, required: true },
  district:      { type: String, default: 'Guntur' },
  state:         { type: String, default: 'Andhra Pradesh' },
  crop:          { type: String, required: true },
  season:        { type: String, enum: ['Kharif', 'Rabi', 'Summer'] },
  quantity:      { type: Number, required: true },
  priceReceived: { type: Number, required: true },
  mspPrice:      { type: Number, required: true },
  buyerType:     { type: String, enum: ['APMC Guntur', 'APMC Tenali', 'APMC Narasaraopet', 'Private Trader', 'FPO', 'Direct Sale', 'ITC', 'NCDEX', 'Other'], required: true },
  saleDate:      { type: Date, required: true },
  compliance:    { type: String, enum: ['compliant', 'warning', 'critical'], default: 'compliant' },
  location: {
    type:        { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [80.4365, 16.3067] }, // Guntur lat/lng
  },
  verified:      { type: Boolean, default: false },
  verifiedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  verifiedAt:    { type: Date },
  createdBy:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  notes:         { type: String },
}, { timestamps: true });

priceReportSchema.index({ district: 1 });
priceReportSchema.index({ crop: 1 });
priceReportSchema.index({ createdAt: -1 });
priceReportSchema.index({ mandal: 1 });
priceReportSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('PriceReport', priceReportSchema);
