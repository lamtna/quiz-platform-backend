const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    package: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: true,
    },
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Coupon',
      default: null,
    },
    originalPrice: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    finalPrice: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['benefitpay', 'credit_card', 'apple_pay', 'google_pay', null],
      default: null,
    },
    status: {
      type: String,
      enum: ['Pending', 'Paid', 'Cancelled', 'Expired'],
      default: 'Pending',
    },
  },
  { timestamps: true }
);

orderSchema.index({ customer: 1, status: 1 });

module.exports = mongoose.model('Order', orderSchema);
