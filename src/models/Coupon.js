const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    expirationDate: {
      type: Date,
      required: true,
    },
    usageLimit: {
      type: Number,
      default: null,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

couponSchema.methods.isValid = function () {
  const now = new Date();
  if (!this.isActive) return { valid: false, reason: 'Coupon is not active' };
  if (now > this.expirationDate) return { valid: false, reason: 'Coupon has expired' };
  if (this.usageLimit !== null && this.usageCount >= this.usageLimit)
    return { valid: false, reason: 'Coupon usage limit reached' };
  return { valid: true };
};

module.exports = mongoose.model('Coupon', couponSchema);
