const Joi = require('joi');

const updateSettings = Joi.object({
  siteName: Joi.string().allow(''),
  siteDescription: Joi.string().allow(''),
  hero: Joi.object({
    title: Joi.string().allow(''),
    subtitle: Joi.string().allow(''),
    ctaText: Joi.string().allow(''),
  }),
  faqs: Joi.array().items(
    Joi.object({
      question: Joi.string().required(),
      answer: Joi.string().required(),
      order: Joi.number().integer().default(0),
    })
  ),
  demoMode: Joi.object({
    isEnabled: Joi.boolean(),
    freeCategories: Joi.array().items(Joi.string().hex().length(24)),
    freeGamesPerDay: Joi.number().integer().min(0),
  }),
  paymentGateways: Joi.object({
    benefitpay: Joi.object({ enabled: Joi.boolean() }),
    creditCard: Joi.object({ enabled: Joi.boolean() }),
    applePay: Joi.object({ enabled: Joi.boolean() }),
    googlePay: Joi.object({ enabled: Joi.boolean() }),
  }),
});

module.exports = { updateSettings };
