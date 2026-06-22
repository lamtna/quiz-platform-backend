const Game = require('../models/Game');
const Customer = require('../models/Customer');
const Category = require('../models/Category');
const Question = require('../models/Question');
const Order = require('../models/Order');
const Package = require('../models/Package');

const getDashboard = async () => {
  const [
    totalGames,
    totalCustomers,
    totalCategories,
    totalQuestions,
    totalRevenue,
    recentGames,
  ] = await Promise.all([
    Game.countDocuments(),
    Customer.countDocuments(),
    Category.countDocuments({ isArchived: false }),
    Question.countDocuments({ isArchived: false }),
    Order.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$finalPrice' } } },
    ]),
    Game.find({ status: 'completed' })
      .populate('customer', 'name')
      .sort({ completedAt: -1 })
      .limit(10),
  ]);

  const [mostSelectedCategory, leastSelectedCategory] = await Promise.all([
    Game.aggregate([
      { $unwind: '$categories' },
      { $group: { _id: '$categories', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]),
    Game.aggregate([
      { $unwind: '$categories' },
      { $group: { _id: '$categories', count: { $sum: 1 } } },
      { $sort: { count: 1 } },
      { $limit: 1 },
    ]),
  ]);

  const [mostOpenedQuestion, leastOpenedQuestion] = await Promise.all([
    Question.findOne({ isArchived: false }).sort({ timesOpened: -1 }).select('text timesOpened points'),
    Question.findOne({ isArchived: false, timesOpened: { $gt: 0 } }).sort({ timesOpened: 1 }).select('text timesOpened points'),
  ]);

  const bestSellingPackage = await Order.aggregate([
    { $match: { status: 'Paid' } },
    { $group: { _id: '$package', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 1 },
    { $lookup: { from: 'packages', localField: '_id', foreignField: '_id', as: 'package' } },
    { $unwind: '$package' },
  ]);

  const monthlyRevenue = await Order.aggregate([
    { $match: { status: 'Paid' } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        revenue: { $sum: '$finalPrice' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': -1, '_id.month': -1 } },
    { $limit: 12 },
  ]);

  return {
    counts: {
      totalGames,
      totalCustomers,
      totalCategories,
      totalQuestions,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
    mostSelectedCategory: mostSelectedCategory[0] || null,
    leastSelectedCategory: leastSelectedCategory[0] || null,
    mostOpenedQuestion,
    leastOpenedQuestion,
    bestSellingPackage: bestSellingPackage[0] || null,
    monthlyRevenue,
    recentGames,
  };
};

module.exports = { getDashboard };
