require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const MSP = require('../models/MSP');
const PriceReport = require('../models/PriceReport');
const Alert = require('../models/Alert');

const MSP_DATA = [
  { cropName: 'Paddy (Common)',   cropTelugu: 'వరి (సాధారణ)',       season: 'Kharif', category: 'Cereals',    mspPrice: 2300, year: '2024-25' },
  { cropName: 'Paddy (Grade A)',  cropTelugu: 'వరి (గ్రేడ్ A)',      season: 'Kharif', category: 'Cereals',    mspPrice: 2320, year: '2024-25' },
  { cropName: 'Maize',            cropTelugu: 'మొక్కజొన్న',           season: 'Kharif', category: 'Cereals',    mspPrice: 2225, year: '2024-25' },
  { cropName: 'Jowar',            cropTelugu: 'జొన్న',                season: 'Kharif', category: 'Cereals',    mspPrice: 3371, year: '2024-25' },
  { cropName: 'Bajra',            cropTelugu: 'సజ్జ',                 season: 'Kharif', category: 'Cereals',    mspPrice: 2625, year: '2024-25' },
  { cropName: 'Red Chilli',       cropTelugu: 'ఎర్ర మిర్చి',          season: 'Rabi',   category: 'Spices',     mspPrice: 5440, year: '2024-25' },
  { cropName: 'Cotton (Medium)',  cropTelugu: 'పత్తి (మీడియం)',        season: 'Kharif', category: 'Fibre',      mspPrice: 7121, year: '2024-25' },
  { cropName: 'Cotton (Long)',    cropTelugu: 'పత్తి (లాంగ్)',         season: 'Kharif', category: 'Fibre',      mspPrice: 7521, year: '2024-25' },
  { cropName: 'Groundnut',        cropTelugu: 'వేరుశనగ',              season: 'Kharif', category: 'Oilseeds',   mspPrice: 6783, year: '2024-25' },
  { cropName: 'Sunflower',        cropTelugu: 'పొద్దుతిరుగుడు',        season: 'Kharif', category: 'Oilseeds',   mspPrice: 7280, year: '2024-25' },
  { cropName: 'Sesame',           cropTelugu: 'నువ్వులు',              season: 'Kharif', category: 'Oilseeds',   mspPrice: 9267, year: '2024-25' },
  { cropName: 'Tobacco (FCV)',    cropTelugu: 'పొగాకు (FCV)',          season: 'Rabi',   category: 'Commercial', mspPrice: 255,  year: '2024-25', unit: 'per kg' },
  { cropName: 'Bengalgram',       cropTelugu: 'సెనగలు',               season: 'Rabi',   category: 'Pulses',     mspPrice: 5440, year: '2024-25' },
  { cropName: 'Blackgram',        cropTelugu: 'మినుములు',              season: 'Kharif', category: 'Pulses',     mspPrice: 8682, year: '2024-25' },
  { cropName: 'Greengram',        cropTelugu: 'పెసలు',                season: 'Kharif', category: 'Pulses',     mspPrice: 8682, year: '2024-25' },
];

const USERS = [
  { fullName: 'G. Srinivasa Rao',   username: 'admin',     email: 'admin@agrirate.ap.gov.in',    password: 'admin123',   role: 'admin',     mandal: 'Guntur HQ' },
  { fullName: 'K. Padmavathi',      username: 'kpadma',    email: 'kpadma@agrirate.ap.gov.in',   password: 'officer123', role: 'officer',   mandal: 'Tenali' },
  { fullName: 'S. Nagalakshmi',     username: 'snaga',     email: 'snaga@agrirate.ap.gov.in',    password: 'officer123', role: 'officer',   mandal: 'Sattenapalle' },
  { fullName: 'V. Ravi Kumar',      username: 'vravi',     email: 'vravi@agrirate.ap.gov.in',    password: 'vol123',     role: 'volunteer', mandal: 'Narasaraopet' },
  { fullName: 'B. Anjaneyulu',      username: 'banjane',   email: 'banjane@agrirate.ap.gov.in',  password: 'vol123',     role: 'volunteer', mandal: 'Macherla' },
  { fullName: 'P. Chandra Mohan',   username: 'pchandra',  email: 'pchandra@agrirate.ap.gov.in', password: 'vol123',     role: 'volunteer', mandal: 'Bapatla' },
];

const initializeDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Initialize MSP data with upsert (only insert if not exists)
    console.log('🌾 Initializing MSP data...');
    const mspOperations = MSP_DATA.map(msp => ({
      updateOne: {
        filter: { cropName: msp.cropName, year: msp.year },
        update: { $setOnInsert: msp },
        upsert: true
      }
    }));
    
    const mspResult = await MSP.bulkWrite(mspOperations);
    console.log(`✅ MSP Data: ${mspResult.upsertedCount} new entries, ${mspResult.modifiedCount} existing entries updated`);

    // Initialize Users with upsert (only insert if not exists)
    console.log('👥 Initializing user accounts...');
    const userOperations = USERS.map(user => ({
      updateOne: {
        filter: { username: user.username },
        update: { $setOnInsert: { ...user, district: 'Guntur', state: 'Andhra Pradesh' } },
        upsert: true
      }
    }));
    
    const userResult = await User.bulkWrite(userOperations);
    console.log(`✅ User Accounts: ${userResult.upsertedCount} new users, ${userResult.modifiedCount} existing users updated`);

    // Check if sample reports exist, create only if database is empty
    const existingReports = await PriceReport.countDocuments();
    if (existingReports === 0) {
      console.log('📊 No existing reports found, creating minimal sample data...');
      
      const mspDocs = await MSP.find({ year: '2024-25' });
      const volunteers = (await User.find({ role: 'volunteer' })).slice(0, 2);
      
      if (volunteers.length > 0 && mspDocs.length > 0) {
        // Create only 2 sample reports for demonstration
        const MANDALS = ['Tenali', 'Narasaraopet'];
        const FARMER_NAMES = ['Venkata Ramaiah', 'Subbamma Devi'];
        const BUYERS = ['APMC Guntur', 'APMC Tenali'];
        
        for (let i = 0; i < 2; i++) {
          const msp = mspDocs[i % mspDocs.length];
          const bias = (Math.random() - 0.42) * 0.2; // Smaller bias for demo
          const price = Math.round(msp.mspPrice * (1 + bias));
          const ratio = price / msp.mspPrice;
          let compliance = 'compliant';
          if (ratio < 0.85) compliance = 'critical';
          else if (ratio < 0.95) compliance = 'warning';

          const mandal = MANDALS[i % MANDALS.length];
          const report = await PriceReport.create({
            farmerName: FARMER_NAMES[i % FARMER_NAMES.length],
            village: mandal + ' village',
            mandal,
            district: 'Guntur',
            state: 'Andhra Pradesh',
            crop: msp.cropName,
            season: msp.season,
            quantity: Math.round(50 + Math.random() * 100),
            priceReceived: price,
            mspPrice: msp.mspPrice,
            buyerType: BUYERS[i % BUYERS.length],
            saleDate: new Date(2024, 8, (i + 1) * 5),
            compliance,
            verified: false,
            createdBy: volunteers[i % volunteers.length]._id,
          });

          // Create alert for non-compliant report
          if (compliance !== 'compliant') {
            await Alert.create({
              reportId: report._id,
              crop: report.crop,
              mandal: report.mandal,
              district: 'Guntur',
              farmerName: report.farmerName,
              mspPrice: report.mspPrice,
              actualPrice: report.priceReceived,
              discrepancyPercent: Math.round((1 - ratio) * 100),
              severity: compliance,
              status: 'new',
            });
          }
        }
        console.log('✅ Created 2 sample reports with alerts for demonstration');
      }
    } else {
      console.log(`📊 Found ${existingReports} existing reports, preserving all user data`);
    }

    console.log('\n🎉 Database initialization complete!');
    console.log('📋 Login credentials:');
    console.log('   Admin     → username: admin    | password: admin123');
    console.log('   Officer   → username: kpadma   | password: officer123');
    console.log('   Volunteer → username: vravi    | password: vol123');
    
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    throw err;
  }
};

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('✅ Database ready for application startup');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Initialization failed:', err);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
