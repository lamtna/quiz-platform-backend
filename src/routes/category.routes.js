const router = require('express').Router();
const ctrl = require('../controllers/category.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createCategory, updateCategory, reorderCategories } = require('../validations/category.validation');
const { PERMISSIONS } = require('../utils/permissions');

// Public: list active categories
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

// Protected
router.post('/', protect('admin'), authorize(PERMISSIONS.manage_categories), validate(createCategory), ctrl.create);
router.put('/reorder', protect('admin'), authorize(PERMISSIONS.manage_categories), validate(reorderCategories), ctrl.reorder);
router.put('/:id', protect('admin'), authorize(PERMISSIONS.manage_categories), validate(updateCategory), ctrl.update);
router.patch('/:id/archive', protect('admin'), authorize(PERMISSIONS.manage_categories), ctrl.archive);
router.patch('/:id/restore', protect('admin'), authorize(PERMISSIONS.manage_categories), ctrl.restore);
router.delete('/:id', protect('admin'), authorize(PERMISSIONS.manage_categories), ctrl.remove);

module.exports = router;
