const router = require('express').Router();
const ctrl = require('../controllers/statistics.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { PERMISSIONS } = require('../utils/permissions');

router.get('/dashboard', protect('admin'), authorize(PERMISSIONS.view_statistics), ctrl.dashboard);

module.exports = router;
