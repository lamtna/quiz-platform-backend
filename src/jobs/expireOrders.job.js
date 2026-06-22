const cron = require('node-cron');
const Order = require('../models/Order');
const logger = require('../utils/logger');

// Run every hour — expire Pending orders older than 24 hours
const expireOrdersJob = cron.schedule('0 * * * *', async () => {
  try {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await Order.updateMany(
      { status: 'Pending', createdAt: { $lt: cutoff } },
      { status: 'Expired' }
    );
    if (result.modifiedCount > 0) {
      logger.info(`expireOrders: expired ${result.modifiedCount} pending orders`);
    }
  } catch (err) {
    logger.error('expireOrders job error:', err.message);
  }
}, { scheduled: false });

module.exports = expireOrdersJob;
