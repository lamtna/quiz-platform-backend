const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/customers/auth', require('./customerAuth.routes'));
router.use('/admins', require('./admin.routes'));
router.use('/categories', require('./category.routes'));
router.use('/questions', require('./question.routes'));
router.use('/games', require('./game.routes'));
router.use('/packages', require('./package.routes'));
router.use('/coupons', require('./coupon.routes'));
router.use('/orders', require('./order.routes'));
router.use('/payments', require('./payment.routes'));
router.use('/statistics', require('./statistics.routes'));
router.use('/settings', require('./settings.routes'));
router.use('/activity-logs', require('./activityLog.routes'));
router.use('/backups', require('./backup.routes'));
router.use('/uploads', require('./upload.routes'));

module.exports = router;
