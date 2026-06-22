const Joi = require('joi');

const createGame = Joi.object({
  mode: Joi.string().valid('paid', 'demo').required(),
  team1Name: Joi.string().min(1).max(50).required(),
  team2Name: Joi.string().min(1).max(50).required(),
  categoryIds: Joi.array().items(Joi.string().hex().length(24)).length(6).required(),
  orderId: Joi.string().hex().length(24).optional(),
});

const updateScore = Joi.object({
  team: Joi.string().valid('team1', 'team2').required(),
  delta: Joi.number().not(0).required(),
  reason: Joi.string().allow('').default(''),
});

const useQuestion = Joi.object({
  questionId: Joi.string().hex().length(24).required(),
});

const autosave = Joi.object({
  state: Joi.object().required(),
});

module.exports = { createGame, updateScore, useQuestion, autosave };
