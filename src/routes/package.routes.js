const router = require('express').Router();
const ctrl = require('../controllers/package.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createPackage, updatePackage } = require('../validations/package.validation');
const { PERMISSIONS } = require('../utils/permissions');

// Public
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

// Admin only
router.post('/', protect('admin'), authorize(PERMISSIONS.manage_packages), validate(createPackage), ctrl.create);
router.put('/:id', protect('admin'), authorize(PERMISSIONS.manage_packages), validate(updatePackage), ctrl.update);
router.delete('/:id', protect('admin'), authorize(PERMISSIONS.manage_packages), ctrl.remove);

module.exports = router;
