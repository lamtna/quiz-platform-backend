const mongoose = require('mongoose');

const backupSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['questions', 'categories', 'games', 'full'],
      required: true,
    },
    fileUrl: { type: String, default: '' },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
      required: true,
    },
    restoredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Backup', backupSchema);
