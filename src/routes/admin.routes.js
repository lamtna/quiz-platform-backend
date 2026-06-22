const router = require('express').Router();
const ctrl = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createAdmin, updateAdmin } = require('../validations/admin.validation');
const { PERMISSIONS } = require('../utils/permissions');

router.use(protect('admin'), authorize(PERMISSIONS.manage_admins));

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', validate(createAdmin), ctrl.create);
router.put('/:id', validate(updateAdmin), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
