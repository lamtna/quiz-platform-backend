const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['normal', 'bonus'],
      default: 'normal',
    },
    points: {
      type: Number,
      enum: [200, 400, 600, 800],
      required: true,
    },
    image: { type: String, default: '' },
    audio: { type: String, default: '' },
    video: { type: String, default: '' },
    youtubeUrl: { type: String, default: '' },
    timerSeconds: {
      type: Number,
      default: 30,
      min: 5,
      max: 300,
    },
    answer: {
      text: { type: String, required: true, trim: true },
      image: { type: String, default: '' },
      explanation: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false },
    timesOpened: { type: Number, default: 0 },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      default: null,
    },
  },
  { timestamps: true }
);

questionSchema.index({ category: 1, isArchived: 1, isActive: 1 });

module.exports = mongoose.model('Question', questionSchema);
