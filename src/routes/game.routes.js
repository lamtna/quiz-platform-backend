const router = require('express').Router();
const ctrl = require('../controllers/game.controller');
const { protect, protectAny } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createGame, updateScore, useQuestion, autosave } = require('../validations/game.validation');

// Create game: customer or admin can create (demo also allows anonymous - but we still require auth for balance tracking)
router.post('/', protectAny, validate(createGame), ctrl.create);

// List games
router.get('/', protectAny, ctrl.getAll);
router.get('/:id', protectAny, ctrl.getOne);

// Game actions
router.patch('/:id/score', protectAny, validate(updateScore), ctrl.updateScore);
router.patch('/:id/question', protectAny, validate(useQuestion), ctrl.useQuestion);
router.patch('/:id/complete', protectAny, ctrl.complete);
router.patch('/:id/autosave', protectAny, validate(autosave), ctrl.autosave);

module.exports = router;
