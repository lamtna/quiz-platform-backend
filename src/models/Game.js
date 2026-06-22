const mongoose = require('mongoose');

const scoreDeltaSchema = new mongoose.Schema({
  team: { type: String, enum: ['team1', 'team2'], required: true },
  delta: { type: Number, required: true },
  reason: { type: String, default: '' },
  adjustedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
  at: { type: Date, default: Date.now },
}, { _id: false });

const boardCellSchema = new mongoose.Schema({
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  question: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  points: { type: Number, enum: [200, 400, 600, 800], required: true },
  isUsed: { type: Boolean, default: false },
}, { _id: false });

const gameSchema = new mongoose.Schema(
  {
    mode: {
      type: String,
      enum: ['paid', 'demo'],
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      default: null,
    },
    team1: {
      name: { type: String, required: true, trim: true },
      score: { type: Number, default: 0 },
    },
    team2: {
      name: { type: String, required: true, trim: true },
      score: { type: Number, default: 0 },
    },
    scoreLog: { type: [scoreDeltaSchema], default: [] },
    categories: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      validate: {
        validator: function (v) {
          return v.length === 6;
        },
        message: 'A game must have exactly 6 categories',
      },
    },
    board: { type: [boardCellSchema], default: [] },
    status: {
      type: String,
      enum: ['setup', 'in_progress', 'paused', 'completed', 'abandoned'],
      default: 'setup',
    },
    winningTeam: {
      type: String,
      enum: ['team1', 'team2', 'tie', null],
      default: null,
    },
    autosaveState: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

gameSchema.index({ customer: 1, status: 1 });
gameSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Game', gameSchema);
