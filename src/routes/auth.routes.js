const router = require('express').Router();
const ctrl = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const { adminLogin, refreshTokenSchema } = require('../validations/auth.validation');

router.post('/login', authLimiter, validate(adminLogin), ctrl.adminLogin);
router.post('/refresh', validate(refreshTokenSchema), ctrl.adminRefresh);
router.post('/logout', protect('admin'), ctrl.adminLogout);
router.get('/me', protect('admin'), ctrl.adminMe);

module.exports = router;
