const Joi = require('joi');

const createCategory = Joi.object({
  name: Joi.string().min(1).max(100).required(),
  displayOrder: Joi.number().integer().min(0).default(0),
  isActive: Joi.boolean().default(true),
  isFeatured: Joi.boolean().default(false),
  isFreeForDemo: Joi.boolean().default(false),
});

const updateCategory = Joi.object({
  name: Joi.string().min(1).max(100),
  displayOrder: Joi.number().integer().min(0),
  isActive: Joi.boolean(),
  isFeatured: Joi.boolean(),
  isFreeForDemo: Joi.boolean(),
  image: Joi.string().uri().allow(''),
});

const reorderCategories = Joi.object({
  orders: Joi.array().items(
    Joi.object({
      id: Joi.string().hex().length(24).required(),
      displayOrder: Joi.number().integer().min(0).required(),
    })
  ).min(1).required(),
});

module.exports = { createCategory, updateCategory, reorderCategories };
