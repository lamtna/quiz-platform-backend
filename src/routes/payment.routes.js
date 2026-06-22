const router = require('express').Router();
const ctrl = require('../controllers/payment.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { PERMISSIONS } = require('../utils/permissions');

router.post('/:orderId/initiate', protect('customer'), ctrl.initiate);
router.post('/:paymentId/confirm', protect('customer'), ctrl.confirm);
router.get('/', protect('admin'), authorize(PERMISSIONS.manage_payments), ctrl.getAll);

module.exports = router;
