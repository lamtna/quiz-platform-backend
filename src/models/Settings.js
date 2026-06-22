const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  order: { type: Number, default: 0 },
}, { _id: false });

const settingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'Quiz Platform' },
    siteLogo: { type: String, default: '' },
    siteDescription: { type: String, default: '' },
    hero: {
      title: { type: String, default: '' },
      subtitle: { type: String, default: '' },
      image: { type: String, default: '' },
      ctaText: { type: String, default: 'Play Now' },
    },
    faqs: { type: [faqSchema], default: [] },
    demoMode: {
      isEnabled: { type: Boolean, default: true },
      freeCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
      freeGamesPerDay: { type: Number, default: 1 },
    },
    paymentGateways: {
      benefitpay: { enabled: { type: Boolean, default: false } },
      creditCard: { enabled: { type: Boolean, default: false } },
      applePay: { enabled: { type: Boolean, default: false } },
      googlePay: { enabled: { type: Boolean, default: false } },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
