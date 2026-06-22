const Joi = require('joi');

const createAdmin = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).required(),
  roleId: Joi.string().hex().length(24).required(),
});

const updateAdmin = Joi.object({
  name: Joi.string().min(2).max(100),
  email: Joi.string().email().lowercase(),
  roleId: Joi.string().hex().length(24),
  isActive: Joi.boolean(),
});

module.exports = { createAdmin, updateAdmin };
