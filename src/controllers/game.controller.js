const gameService = require('../services/game.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.create = asyncHandler(async (req, res) => {
  const customer = req.userType === 'customer' ? req.user : null;
  const game = await gameService.createGame(req.body, customer);
  sendCreated(res, game, 'Game created');
});

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, status, mode } = req.query;
  const filter = { page: +page || 1, limit: +limit || 20 };
  if (status) filter.status = status;
  if (mode) filter.mode = mode;
  if (req.userType === 'customer') filter.customer = req.user._id;

  const result = await gameService.getGames(filter);
  sendSuccess(res, result, 'Games retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const game = await gameService.getGameById(req.params.id);
  sendSuccess(res, game, 'Game retrieved');
});

exports.updateScore = asyncHandler(async (req, res) => {
  const adminId = req.userType === 'admin' ? req.user._id : null;
  const game = await gameService.updateScore(req.params.id, req.body, adminId);
  sendSuccess(res, game, 'Score updated');
});

exports.useQuestion = asyncHandler(async (req, res) => {
  const game = await gameService.useQuestion(req.params.id, req.body.questionId);
  sendSuccess(res, game, 'Question marked as used');
});

exports.complete = asyncHandler(async (req, res) => {
  const game = await gameService.completeGame(req.params.id);
  sendSuccess(res, game, 'Game completed');
});

exports.autosave = asyncHandler(async (req, res) => {
  const game = await gameService.autosaveGame(req.params.id, req.body.state);
  sendSuccess(res, game, 'Game state saved');
});
