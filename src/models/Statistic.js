const mongoose = require('mongoose');

const statisticSchema = new mongoose.Schema(
  {
    period: {
      type: String,
      enum: ['daily', 'monthly'],
      required: true,
    },
    date: { type: Date, required: true },
    totalGames: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    newCustomers: { type: Number, default: 0 },
    bestSellingPackage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      default: null,
    },
    mostSelectedCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
  },
  { timestamps: true }
);

statisticSchema.index({ period: 1, date: -1 });

module.exports = mongoose.model('Statistic', statisticSchema);
