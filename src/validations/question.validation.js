const Joi = require('joi');

const createQuestion = Joi.object({
  category: Joi.string().hex().length(24).required(),
  text: Joi.string().min(1).required(),
  type: Joi.string().valid('normal', 'bonus').default('normal'),
  points: Joi.number().valid(200, 400, 600, 800).required(),
  image: Joi.string().uri().allow('').default(''),
  audio: Joi.string().uri().allow('').default(''),
  video: Joi.string().uri().allow('').default(''),
  youtubeUrl: Joi.string().uri().allow('').default(''),
  timerSeconds: Joi.number().integer().min(5).max(300).default(30),
  answer: Joi.object({
    text: Joi.string().min(1).required(),
    image: Joi.string().uri().allow('').default(''),
    explanation: Joi.string().allow('').default(''),
  }).required(),
  isActive: Joi.boolean().default(true),
});

const updateQuestion = Joi.object({
  category: Joi.string().hex().length(24),
  text: Joi.string().min(1),
  type: Joi.string().valid('normal', 'bonus'),
  points: Joi.number().valid(200, 400, 600, 800),
  image: Joi.string().uri().allow(''),
  audio: Joi.string().uri().allow(''),
  video: Joi.string().uri().allow(''),
  youtubeUrl: Joi.string().uri().allow(''),
  timerSeconds: Joi.number().integer().min(5).max(300),
  answer: Joi.object({
    text: Joi.string().min(1),
    image: Joi.string().uri().allow(''),
    explanation: Joi.string().allow(''),
  }),
  isActive: Joi.boolean(),
});

module.exports = { createQuestion, updateQuestion };
