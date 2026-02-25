require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const MSP = require('../models/MSP');
const PriceReport = require('../models/PriceReport');
const Alert = require('../models/Alert');

// Generate current year dynamically
const currentYear = new Date().getFullYear();
const yearString = `${currentYear}-${currentYear + 1}`;

const MSP_DATA = [
  { cropName: 'Paddy (Common)',   cropTelugu: 'వరి (సాధారణ)',       season: 'Kharif', category: 'Cereals',    mspPrice: 2450, year: yearString },
  { cropName: 'Paddy (Grade A)',  cropTelugu: 'వరి (గ్రేడ్ A)',      season: 'Kharif', category: 'Cereals',    mspPrice: 2470, year: yearString },
  { cropName: 'Maize',            cropTelugu: 'మొక్కజొన్న',           season: 'Kharif', category: 'Cereals',    mspPrice: 2350, year: yearString },
  { cropName: 'Jowar',            cropTelugu: 'జొన్న',                season: 'Kharif', category: 'Cereals',    mspPrice: 3550, year: yearString },
  { cropName: 'Bajra',            cropTelugu: 'సజ్జ',                 season: 'Kharif', category: 'Cereals',    mspPrice: 2750, year: yearString },
  { cropName: 'Red Chilli',       cropTelugu: 'ఎర్ర మిర్చి',          season: 'Rabi',   category: 'Spices',     mspPrice: 11200, year: yearString },
  { cropName: 'Cotton (Medium)',  cropTelugu: 'పత్తి (మీడియం)',        season: 'Kharif', category: 'Fibre',      mspPrice: 7521, year: yearString },
  { cropName: 'Cotton (Long)',    cropTelugu: 'పత్తి (లాంగ్)',         season: 'Kharif', category: 'Fibre',      mspPrice: 7921, year: yearString },
  { cropName: 'Groundnut',        cropTelugu: 'వేరుశనగ',              season: 'Kharif', category: 'Oilseeds',   mspPrice: 7128, year: yearString },
  { cropName: 'Sunflower',        cropTelugu: 'పొద్దుతిరుగుడు',        season: 'Kharif', category: 'Oilseeds',   mspPrice: 7680, year: yearString },
  { cropName: 'Sesame',           cropTelugu: 'నువ్వులు',              season: 'Kharif', category: 'Oilseeds',   mspPrice: 9867, year: yearString },
  { cropName: 'Tobacco (FCV)',    cropTelugu: 'పొగాకు (FCV)',          season: 'Rabi',   category: 'Commercial', mspPrice: 275,  year: yearString, unit: 'per kg' },
  { cropName: 'Bengalgram',       cropTelugu: 'సెనగలు',               season: 'Rabi',   category: 'Pulses',     mspPrice: 5850, year: yearString },
  { cropName: 'Blackgram',        cropTelugu: 'మినుములు',              season: 'Kharif', category: 'Pulses',     mspPrice: 9282, year: yearString },
  { cropName: 'Greengram',        cropTelugu: 'పెసలు',                season: 'Kharif', category: 'Pulses',     mspPrice: 9282, year: yearString },
];

const USERS = [
  { fullName: 'G. Srinivasa Rao',   username: 'admin',     email: 'admin@agrirate.ap.gov.in',    password: 'admin123',   role: 'admin',     mandal: 'Guntur HQ' },
  { fullName: 'K. Padmavathi',      username: 'kpadma',    email: 'kpadma@agrirate.ap.gov.in',   password: 'officer123', role: 'officer',   mandal: 'Tenali' },
  { fullName: 'S. Nagalakshmi',     username: 'snaga',     email: 'snaga@agrirate.ap.gov.in',    password: 'officer123', role: 'officer',   mandal: 'Sattenapalle' },
  { fullName: 'V. Ravi Kumar',      username: 'vravi',     email: 'vravi@agrirate.ap.gov.in',    password: 'vol123',     role: 'volunteer', mandal: 'Narasaraopet' },
  { fullName: 'B. Anjaneyulu',      username: 'banjane',   email: 'banjane@agrirate.ap.gov.in',  password: 'vol123',     role: 'volunteer', mandal: 'Macherla' },
  { fullName: 'P. Chandra Mohan',   username: 'pchandra',  email: 'pchandra@agrirate.ap.gov.in', password: 'vol123',     role: 'volunteer', mandal: 'Bapatla' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Seed MSP data with upsert (only insert if not exists)
    const mspOperations = MSP_DATA.map(msp => ({
      updateOne: {
        filter: { cropName: msp.cropName, year: msp.year },
        update: { $setOnInsert: msp },
        upsert: true
      }
    }));
    
    const mspResult = await MSP.bulkWrite(mspOperations);
    console.log(`✅ Processed ${mspResult.upsertedCount} new MSP entries, ${mspResult.modifiedCount} existing entries updated`);

    // Seed Users with upsert (only insert if not exists)
    const userOperations = USERS.map(user => ({
      updateOne: {
        filter: { username: user.username },
        update: { $setOnInsert: { ...user, district: 'Guntur', state: 'Andhra Pradesh' } },
        upsert: true
      }
    }));
    
    const userResult = await User.bulkWrite(userOperations);
    console.log(`✅ Processed ${userResult.upsertedCount} new users, ${userResult.modifiedCount} existing users updated`);

    // Only seed sample reports if none exist (for demo purposes)
    const existingReports = await PriceReport.countDocuments();
    if (existingReports === 0) {
      console.log('📊 No existing reports found, creating sample data...');
      
      const mspDocs = await MSP.find({ year: yearString });
      const volunteers = (await User.find({ role: 'volunteer' })).slice(0, 3); // Use first 3 volunteers
      
      if (volunteers.length > 0 && mspDocs.length > 0) {
        const MANDALS = ['Tenali','Narasaraopet','Sattenapalle','Macherla','Bapatla'];
        const FARMER_NAMES = ['Venkata Ramaiah','Subbamma Devi','Krishna Reddy'];
        const BUYERS = ['APMC Guntur','APMC Tenali','APMC Narasaraopet','Private Trader'];
        
        // Create only 5 sample reports for demo
        for (let i = 0; i < 5; i++) {
          const msp = mspDocs[i % mspDocs.length];
          const bias = (Math.random() - 0.42) * 0.3;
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
            quantity: Math.round(20 + Math.random() * 200),
            priceReceived: price,
            mspPrice: msp.mspPrice,
            buyerType: BUYERS[i % BUYERS.length],
            saleDate: new Date(currentYear, Math.floor(i / 5), (i % 28) + 1),
            compliance,
            verified: i % 3 === 0,
            createdBy: volunteers[i % volunteers.length]._id,
          });

          // Create alerts for non-compliant reports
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
        console.log('✅ Created 5 sample reports with alerts');
      }
    } else {
      console.log(`📊 Found ${existingReports} existing reports, preserving user data`);
    }

    console.log('\n🎉 Seed complete! Login credentials:');
    console.log('   Admin     → username: admin    | password: admin123');
    console.log('   Officer   → username: kpadma   | password: officer123');
    console.log('   Volunteer → username: vravi    | password: vol123');
    
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
