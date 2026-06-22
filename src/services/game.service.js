const Game = require('../models/Game');
const Question = require('../models/Question');
const Category = require('../models/Category');
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Settings = require('../models/Settings');
const ApiError = require('../utils/ApiError');

const POINTS = [200, 400, 600, 800];

const buildBoard = async (categoryIds) => {
  const board = [];
  for (const catId of categoryIds) {
    for (const points of POINTS) {
      const question = await Question.findOne({
        category: catId,
        points,
        isActive: true,
        isArchived: false,
      });
      if (question) {
        board.push({ category: catId, question: question._id, points, isUsed: false });
      }
    }
  }
  return board;
};

const createGame = async (data, customer) => {
  const { mode, team1Name, team2Name, categoryIds, orderId } = data;

  // Validate categories exist and are active
  const categories = await Category.find({
    _id: { $in: categoryIds },
    isActive: true,
    isArchived: false,
  });
  if (categories.length !== 6) throw new ApiError(400, 'All 6 categories must exist and be active');

  if (mode === 'demo') {
    // Check demo mode settings
    const settings = await Settings.findOne();
    if (settings && !settings.demoMode.isEnabled) {
      throw new ApiError(403, 'Demo mode is currently disabled');
    }

    if (customer) {
      // Reset daily counter if needed
      const today = new Date().toDateString();
      const lastPlay = customer.lastDemoPlayDate ? new Date(customer.lastDemoPlayDate).toDateString() : null;
      if (lastPlay !== today) {
        customer.demoGamesPlayedToday = 0;
      }

      const limit = settings ? settings.demoMode.freeGamesPerDay : 1;
      if (customer.demoGamesPlayedToday >= limit) {
        throw new ApiError(403, 'Daily demo game limit reached');
      }

      // Validate demo categories
      if (settings && settings.demoMode.freeCategories.length > 0) {
        const freeCatIds = settings.demoMode.freeCategories.map((c) => c.toString());
        const invalidCat = categoryIds.find((id) => !freeCatIds.includes(id.toString()));
        if (invalidCat) throw new ApiError(400, 'Demo mode only allows free categories');
      }
    }
  }

  if (mode === 'paid') {
    if (!customer) throw new ApiError(401, 'Authentication required for paid games');
    if (!orderId) throw new ApiError(400, 'orderId required for paid games');

    const order = await Order.findOne({ _id: orderId, customer: customer._id, status: 'Paid' });
    if (!order) throw new ApiError(400, 'Valid paid order not found');

    if (customer.gamesBalance < 1) throw new ApiError(400, 'Insufficient game balance');

    customer.gamesBalance -= 1;
    await customer.save();
  }

  const board = await buildBoard(categoryIds);

  const gameData = {
    mode,
    categories: categoryIds,
    board,
    team1: { name: team1Name, score: 0 },
    team2: { name: team2Name, score: 0 },
    customer: customer ? customer._id : null,
    order: orderId || null,
    status: 'in_progress',
    startedAt: new Date(),
  };

  const game = await Game.create(gameData);

  if (mode === 'demo' && customer) {
    customer.demoGamesPlayedToday += 1;
    customer.lastDemoPlayDate = new Date();
    await customer.save();
  }

  return Game.findById(game._id)
    .populate('categories', 'name image')
    .populate('board.question', 'text points type timerSeconds')
    .populate('board.category', 'name image');
};

const getGameById = async (id) => {
  const game = await Game.findById(id)
    .populate('categories', 'name image')
    .populate('customer', 'name email')
    .populate('board.question')
    .populate('board.category', 'name image');
  if (!game) throw new ApiError(404, 'Game not found');
  return game;
};

const updateScore = async (gameId, { team, delta, reason }, adminId) => {
  const game = await Game.findById(gameId);
  if (!game) throw new ApiError(404, 'Game not found');
  if (game.status !== 'in_progress') throw new ApiError(400, 'Game is not in progress');

  game[team].score += delta;
  game.scoreLog.push({ team, delta, reason, adjustedBy: adminId || null, at: new Date() });
  await game.save();
  return game;
};

const useQuestion = async (gameId, questionId) => {
  const game = await Game.findById(gameId);
  if (!game) throw new ApiError(404, 'Game not found');
  if (game.status !== 'in_progress') throw new ApiError(400, 'Game is not in progress');

  const cell = game.board.find((b) => b.question.toString() === questionId);
  if (!cell) throw new ApiError(404, 'Question not on this game board');
  if (cell.isUsed) throw new ApiError(400, 'Question already used');

  cell.isUsed = true;
  await game.save();

  await Question.findByIdAndUpdate(questionId, { $inc: { timesOpened: 1 } });

  return game;
};

const completeGame = async (gameId) => {
  const game = await Game.findById(gameId);
  if (!game) throw new ApiError(404, 'Game not found');
  if (game.status === 'completed') throw new ApiError(400, 'Game already completed');

  let winningTeam = 'tie';
  if (game.team1.score > game.team2.score) winningTeam = 'team1';
  else if (game.team2.score > game.team1.score) winningTeam = 'team2';

  game.status = 'completed';
  game.winningTeam = winningTeam;
  game.completedAt = new Date();
  await game.save();
  return game;
};

const autosaveGame = async (gameId, state) => {
  const game = await Game.findByIdAndUpdate(gameId, { autosaveState: state }, { new: true });
  if (!game) throw new ApiError(404, 'Game not found');
  return game;
};

const getGames = async ({ page = 1, limit = 20, customer, status, mode } = {}) => {
  const filter = {};
  if (customer) filter.customer = customer;
  if (status) filter.status = status;
  if (mode) filter.mode = mode;

  const skip = (page - 1) * limit;
  const [games, total] = await Promise.all([
    Game.find(filter)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Game.countDocuments(filter),
  ]);
  return { games, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { createGame, getGameById, updateScore, useQuestion, completeGame, autosaveGame, getGames };
