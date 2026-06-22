const Joi = require('joi');

const adminLogin = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

const customerRegister = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().optional().allow(''),
});

const customerLogin = Joi.object({
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = { adminLogin, customerRegister, customerLogin, refreshTokenSchema };
