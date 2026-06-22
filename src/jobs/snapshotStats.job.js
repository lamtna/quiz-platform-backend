const cron = require('node-cron');
const Game = require('../models/Game');
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Statistic = require('../models/Statistic');
const logger = require('../utils/logger');

// Run at midnight daily
const snapshotStatsJob = cron.schedule('0 0 * * *', async () => {
  try {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const today = new Date(yesterday);
    today.setDate(today.getDate() + 1);

    const [totalGames, totalRevenue, newCustomers, bestPkg, mostCat] = await Promise.all([
      Game.countDocuments({ status: 'completed', completedAt: { $gte: yesterday, $lt: today } }),
      Order.aggregate([
        { $match: { status: 'Paid', updatedAt: { $gte: yesterday, $lt: today } } },
        { $group: { _id: null, total: { $sum: '$finalPrice' } } },
      ]),
      Customer.countDocuments({ createdAt: { $gte: yesterday, $lt: today } }),
      Order.aggregate([
        { $match: { status: 'Paid', updatedAt: { $gte: yesterday, $lt: today } } },
        { $group: { _id: '$package', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
      Game.aggregate([
        { $match: { startedAt: { $gte: yesterday, $lt: today } } },
        { $unwind: '$categories' },
        { $group: { _id: '$categories', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 1 },
      ]),
    ]);

    await Statistic.findOneAndUpdate(
      { period: 'daily', date: yesterday },
      {
        totalGames,
        totalRevenue: totalRevenue[0]?.total || 0,
        newCustomers,
        bestSellingPackage: bestPkg[0]?._id || null,
        mostSelectedCategory: mostCat[0]?._id || null,
      },
      { upsert: true, new: true }
    );

    logger.info(`snapshotStats: daily snapshot saved for ${yesterday.toDateString()}`);
  } catch (err) {
    logger.error('snapshotStats job error:', err.message);
  }
}, { scheduled: false });

module.exports = snapshotStatsJob;
