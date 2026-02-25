const mongoose = require('mongoose');

const mspSchema = new mongoose.Schema({
  cropName:    { type: String, required: true },
  cropTelugu:  { type: String },
  season:      { type: String, enum: ['Kharif', 'Rabi', 'Summer'], required: true },
  category:    { type: String, enum: ['Cereals', 'Pulses', 'Oilseeds', 'Spices', 'Fibre', 'Commercial'], required: true },
  mspPrice:    { type: Number, required: true },
  unit:        { type: String, default: 'per quintal' },
  year:        { type: String, required: true },
  state:       { type: String, default: 'Andhra Pradesh' },
}, { timestamps: true });

mspSchema.index({ cropName: 1, year: 1 });

module.exports = mongoose.model('MSP', mspSchema);
