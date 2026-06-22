const router = require('express').Router();
const ctrl = require('../controllers/settings.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { updateSettings } = require('../validations/settings.validation');
const { PERMISSIONS } = require('../utils/permissions');

// Public (for landing page)
router.get('/', ctrl.get);

// Admin only
router.put('/', protect('admin'), authorize(PERMISSIONS.manage_settings), validate(updateSettings), ctrl.update);

module.exports = router;
