const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// ── Security Middleware ──
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));

// ── Rate Limiting ──
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 100 });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
app.use('/api/', limiter);
app.use('/api/auth/login', authLimiter);

// ── General Middleware ──
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// ── Routes ──
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/alerts',  require('./routes/alerts'));
app.use('/api/msp',     require('./routes/msp'));
app.use('/api/msp-update', require('./routes/mspUpdate'));
app.use('/api/users',   require('./routes/users'));
app.use('/api/export',  require('./routes/export'));

// ── Initialize MSP Update Service ──
const mspUpdateService = require('./services/mspUpdateService');

// ── Health Check ──
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', district: 'Guntur', state: 'Andhra Pradesh' });
});

// ── Global Error Handler ──
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// ── Connect to MongoDB & Start ──
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected — AgriRate Guntur DB');
    
    // Start MSP update service
    mspUpdateService.startScheduledUpdates();
    
    // Initial MSP update on startup
    setTimeout(async () => {
      console.log('🔄 Performing initial MSP update...');
      await mspUpdateService.updateMSPPrices();
    }, 5000); // Wait 5 seconds after server starts
    
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Backend running at http://localhost:${process.env.PORT || 5000}`);
      console.log('🔄 MSP Auto-Updates: Every 6 hours + midnight daily');
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });
