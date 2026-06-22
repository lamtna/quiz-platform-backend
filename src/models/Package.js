const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    gamesCount: {
      type: Number,
      enum: [1, 2, 5, 10],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Package', packageSchema);
