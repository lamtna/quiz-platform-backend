const router = require('express').Router();
const ctrl = require('../controllers/order.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createOrder } = require('../validations/order.validation');
const { PERMISSIONS } = require('../utils/permissions');

router.post('/', protect('customer'), validate(createOrder), ctrl.create);
router.get('/my', protect('customer'), ctrl.myOrders);
router.get('/', protect('admin'), authorize(PERMISSIONS.manage_orders), ctrl.getAll);

module.exports = router;
