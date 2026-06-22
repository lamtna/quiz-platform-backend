const router = require('express').Router();
const ctrl = require('../controllers/coupon.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { validate } = require('../middleware/validate.middleware');
const { createCoupon, updateCoupon, validateCouponSchema } = require('../validations/coupon.validation');
const { PERMISSIONS } = require('../utils/permissions');

// Customer: validate coupon during checkout
router.post('/validate', protect('customer'), validate(validateCouponSchema), ctrl.validate);

// Admin
router.use(protect('admin'), authorize(PERMISSIONS.manage_coupons));
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', validate(createCoupon), ctrl.create);
router.put('/:id', validate(updateCoupon), ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
