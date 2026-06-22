const Joi = require('joi');

const createPackage = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  gamesCount: Joi.number().valid(1, 2, 5, 10).required(),
  price: Joi.number().min(0).required(),
  isActive: Joi.boolean().default(true),
});

const updatePackage = Joi.object({
  name: Joi.string().min(1).max(100),
  price: Joi.number().min(0),
  isActive: Joi.boolean(),
});

module.exports = { createPackage, updatePackage };
