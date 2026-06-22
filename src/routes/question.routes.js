const router = require('express').Router();
const ctrl = require('../controllers/question.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createQuestion, updateQuestion } = require('../validations/question.validation');
const { PERMISSIONS } = require('../utils/permissions');

router.use(protect('admin'));

router.get('/', authorize(PERMISSIONS.view_questions), ctrl.getAll);
router.get('/:id', authorize(PERMISSIONS.view_questions), ctrl.getOne);
router.post('/', authorize(PERMISSIONS.manage_questions), validate(createQuestion), ctrl.create);
router.put('/:id', authorize(PERMISSIONS.manage_questions), validate(updateQuestion), ctrl.update);
router.patch('/:id/archive', authorize(PERMISSIONS.manage_questions), ctrl.archive);
router.patch('/:id/restore', authorize(PERMISSIONS.manage_questions), ctrl.restore);
router.delete('/:id', authorize(PERMISSIONS.manage_questions), ctrl.remove);

module.exports = router;
