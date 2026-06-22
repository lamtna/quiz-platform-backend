const Joi = require('joi');

const createOrder = Joi.object({
  packageId: Joi.string().hex().length(24).required(),
  couponCode: Joi.string().allow('').optional(),
  paymentMethod: Joi.string()
    .valid('benefitpay', 'credit_card', 'apple_pay', 'google_pay')
    .required(),
});

module.exports = { createOrder };
