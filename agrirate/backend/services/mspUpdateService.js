const MSP = require('../models/MSP');
const axios = require('axios');
const cron = require('node-cron');

class MSPUpdateService {
  constructor() {
    this.isUpdating = false;
    this.lastUpdate = null;
  }

  // Government MSP APIs and data sources
  async fetchMSPFromGovernment() {
    try {
      const sources = [
        {
          name: 'AP Agriculture Portal',
          url: 'https://agri.ap.gov.in/api/msp-prices',
          headers: { 'User-Agent': 'AgriRate-Monitor/1.0' }
        },
        {
          name: 'MSP Dashboard',
          url: 'https://msp.gov.in/api/prices',
          headers: { 'User-Agent': 'AgriRate-Monitor/1.0' }
        },
        {
          name: 'eNAM API',
          url: 'https://enam.gov.in/api/market-prices',
          headers: { 'User-Agent': 'AgriRate-Monitor/1.0' }
        }
      ];

      for (const source of sources) {
        try {
          console.log(`🔄 Fetching MSP from ${source.name}...`);
          const response = await axios.get(source.url, { 
            headers: source.headers,
            timeout: 10000
          });
          
          if (response.data && response.data.prices) {
            console.log(`✅ Successfully fetched from ${source.name}`);
            return this.parseGovernmentData(response.data);
          }
        } catch (error) {
          console.log(`❌ Failed to fetch from ${source.name}:`, error.message);
          continue;
        }
      }

      // Fallback to mock data if all APIs fail
      console.log('⚠️ All APIs failed, using fallback data');
      return this.getFallbackMSPData();
      
    } catch (error) {
      console.error('❌ MSP Update failed:', error.message);
      return this.getFallbackMSPData();
    }
  }

  // Parse government API response format
  parseGovernmentData(data) {
    const mspData = [];
    
    if (data.prices && Array.isArray(data.prices)) {
      data.prices.forEach(item => {
        mspData.push({
          cropName: item.cropName || item.name,
          cropTelugu: item.cropNameTelugu || item.nameTelugu,
          season: item.season || this.detectSeason(item.cropName),
          category: this.detectCategory(item.cropName),
          mspPrice: parseFloat(item.msp || item.price),
          unit: item.unit || 'per quintal',
          year: data.year || '2024-25',
          state: 'Andhra Pradesh',
          source: data.source || 'Government API'
        });
      });
    }

    return mspData;
  }

  // Fallback MSP data when APIs are unavailable
  getFallbackMSPData() {
    const currentYear = new Date().getFullYear();
    const year = `${currentYear}-${currentYear + 1}`;
    return [
      { cropName: 'Paddy (Common)', cropTelugu: 'వరి (సాధారణ)', season: 'Kharif', category: 'Cereals', mspPrice: 2450, year, source: 'Fallback' },
      { cropName: 'Paddy (Grade A)', cropTelugu: 'వరి (గ్రేడ్ A)', season: 'Kharif', category: 'Cereals', mspPrice: 2470, year, source: 'Fallback' },
      { cropName: 'Maize', cropTelugu: 'మొక్కజొన్న', season: 'Kharif', category: 'Cereals', mspPrice: 2350, year, source: 'Fallback' },
      { cropName: 'Red Chilli', cropTelugu: 'ఎర్ర మిర్చి', season: 'Rabi', category: 'Spices', mspPrice: 11200, year, source: 'Fallback' },
      { cropName: 'Cotton (Medium)', cropTelugu: 'పత్తి (మీడియం)', season: 'Kharif', category: 'Fibre', mspPrice: 7521, year, source: 'Fallback' },
      { cropName: 'Groundnut', cropTelugu: 'వేరుశనగ', season: 'Kharif', category: 'Oilseeds', mspPrice: 7128, year, source: 'Fallback' },
      // Add more crops as needed
    ];
  }

  // Detect crop season based on name
  detectSeason(cropName) {
    const kharifCrops = ['Paddy', 'Maize', 'Cotton', 'Groundnut', 'Sunflower', 'Sesame', 'Blackgram', 'Greengram'];
    const rabiCrops = ['Red Chilli', 'Bengalgram', 'Tobacco'];
    
    if (kharifCrops.some(crop => cropName.includes(crop))) return 'Kharif';
    if (rabiCrops.some(crop => cropName.includes(crop))) return 'Rabi';
    return 'Kharif'; // default
  }

  // Detect crop category
  detectCategory(cropName) {
    const categories = {
      'Cereals': ['Paddy', 'Maize', 'Jowar', 'Bajra'],
      'Pulses': ['Bengalgram', 'Blackgram', 'Greengram'],
      'Oilseeds': ['Groundnut', 'Sunflower', 'Sesame'],
      'Spices': ['Red Chilli'],
      'Fibre': ['Cotton'],
      'Commercial': ['Tobacco']
    };

    for (const [category, crops] of Object.entries(categories)) {
      if (crops.some(crop => cropName.includes(crop))) return category;
    }
    return 'Cereals'; // default
  }

  // Update MSP prices in database
  async updateMSPPrices() {
    if (this.isUpdating) {
      console.log('⏳ MSP update already in progress...');
      return;
    }

    this.isUpdating = true;
    console.log('🔄 Starting MSP price update...');

    try {
      const mspData = await this.fetchMSPFromGovernment();
      const currentYear = new Date().getFullYear();
      const year = `${currentYear}-${currentYear + 1}`;

      let updatedCount = 0;
      let newCount = 0;

      for (const msp of mspData) {
        const existing = await MSP.findOne({ 
          cropName: msp.cropName, 
          year: msp.year || year 
        });

        if (existing) {
          // Update existing record
          await MSP.updateOne(
            { cropName: msp.cropName, year: msp.year || year },
            { 
              $set: {
                mspPrice: msp.mspPrice,
                source: msp.source,
                updatedAt: new Date()
              }
            }
          );
          updatedCount++;
          console.log(`📊 Updated ${msp.cropName}: ₹${existing.mspPrice} → ₹${msp.mspPrice}`);
        } else {
          // Create new record
          await MSP.create({
            ...msp,
            year: msp.year || year
          });
          newCount++;
          console.log(`➕ Added ${msp.cropName}: ₹${msp.mspPrice}`);
        }
      }

      this.lastUpdate = new Date();
      console.log(`✅ MSP Update Complete: ${updatedCount} updated, ${newCount} new`);
      
      return {
        success: true,
        updated: updatedCount,
        new: newCount,
        total: mspData.length,
        lastUpdate: this.lastUpdate
      };

    } catch (error) {
      console.error('❌ MSP Update Error:', error.message);
      return { success: false, error: error.message };
    } finally {
      this.isUpdating = false;
    }
  }

  // Get current MSP status
  async getMSPStatus() {
    try {
      const totalMSP = await MSP.countDocuments();
      const latestYear = await MSP.findOne().sort({ year: -1 });
      const recentUpdates = await MSP.find()
        .sort({ updatedAt: -1 })
        .limit(5)
        .select('cropName mspPrice updatedAt source');

      return {
        totalCrops: totalMSP,
        latestYear: latestYear?.year || 'N/A',
        lastUpdate: this.lastUpdate,
        recentUpdates: recentUpdates.map(item => ({
          crop: item.cropName,
          price: item.mspPrice,
          updated: item.updatedAt,
          source: item.source
        }))
      };
    } catch (error) {
      console.error('❌ MSP Status Error:', error.message);
      return { error: error.message };
    }
  }

  // Manual MSP update from admin
  async manualUpdate(cropUpdates) {
    try {
      let updatedCount = 0;
      const currentYear = new Date().getFullYear();
      const defaultYear = `${currentYear}-${currentYear + 1}`;
      
      for (const update of cropUpdates) {
        const { cropName, mspPrice, year } = update;
        
        const result = await MSP.updateOne(
          { cropName, year: year || defaultYear },
          { 
            $set: { 
              mspPrice, 
              source: 'Manual Update',
              updatedAt: new Date() 
            }
          },
          { upsert: true }
        );

        if (result.upsertedId) {
          console.log(`➕ Added ${cropName}: ₹${mspPrice}`);
          updatedCount++;
        } else if (result.modifiedCount > 0) {
          console.log(`📊 Updated ${cropName}: ₹${mspPrice}`);
          updatedCount++;
        }
      }

      return {
        success: true,
        updated: updatedCount,
        message: `Successfully updated ${updatedCount} MSP prices`
      };
    } catch (error) {
      console.error('❌ Manual Update Error:', error.message);
      return { success: false, error: error.message };
    }
  }

  // Start automatic updates (cron job)
  startScheduledUpdates() {
    console.log('⏰ Starting scheduled MSP updates...');
    
    // Update every 6 hours
    cron.schedule('0 */6 * * *', async () => {
      console.log('⏰ Scheduled MSP update triggered');
      await this.updateMSPPrices();
    });

    // Also update at midnight daily
    cron.schedule('0 0 * * *', async () => {
      console.log('🌙 Daily midnight MSP update triggered');
      await this.updateMSPPrices();
    });

    console.log('✅ Scheduled updates configured (every 6 hours + midnight daily)');
  }
}

module.exports = new MSPUpdateService();
