const Joi = require('joi');

const createCoupon = Joi.object({
  code: Joi.string().min(3).max(20).required(),
  type: Joi.string().valid('percentage', 'fixed').required(),
  value: Joi.number().min(0).required(),
  expirationDate: Joi.date().required(),
  usageLimit: Joi.number().integer().min(1).allow(null).default(null),
  isActive: Joi.boolean().default(true),
});

const updateCoupon = Joi.object({
  type: Joi.string().valid('percentage', 'fixed'),
  value: Joi.number().min(0),
  expirationDate: Joi.date(),
  usageLimit: Joi.number().integer().min(1).allow(null),
  isActive: Joi.boolean(),
});

const validateCouponSchema = Joi.object({
  code: Joi.string().required(),
  packageId: Joi.string().hex().length(24).required(),
});

module.exports = { createCoupon, updateCoupon, validateCouponSchema };
