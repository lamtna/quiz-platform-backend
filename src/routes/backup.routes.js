const router = require('express').Router();
const ctrl = require('../controllers/backup.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { PERMISSIONS } = require('../utils/permissions');

router.use(protect('admin'), authorize(PERMISSIONS.manage_backups));

router.get('/', ctrl.getAll);
router.post('/export', ctrl.export);

module.exports = router;
