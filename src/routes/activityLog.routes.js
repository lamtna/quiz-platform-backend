const router = require('express').Router();
const ctrl = require('../controllers/activityLog.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { PERMISSIONS } = require('../utils/permissions');

router.get('/', protect('admin'), authorize(PERMISSIONS.view_statistics), ctrl.getAll);

module.exports = router;
