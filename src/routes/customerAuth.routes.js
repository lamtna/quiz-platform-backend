const router = require('express').Router();
const ctrl = require('../controllers/customerAuth.controller');
const { protect } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimiter.middleware');
const { customerRegister, customerLogin, refreshTokenSchema } = require('../validations/auth.validation');

router.post('/register', authLimiter, validate(customerRegister), ctrl.register);
router.post('/login', authLimiter, validate(customerLogin), ctrl.login);
router.post('/refresh', validate(refreshTokenSchema), ctrl.refresh);
router.post('/logout', protect('customer'), ctrl.logout);
router.get('/me', protect('customer'), ctrl.me);

module.exports = router;
