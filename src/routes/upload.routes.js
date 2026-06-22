const router = require('express').Router();
const ctrl = require('../controllers/upload.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/rbac.middleware');
const { uploadImage, uploadAudio, uploadVideo, uploadAny } = require('../middleware/upload.middleware');
const { PERMISSIONS } = require('../utils/permissions');

router.post('/image', protect('admin'), authorize(PERMISSIONS.upload_media), uploadImage, ctrl.upload);
router.post('/audio', protect('admin'), authorize(PERMISSIONS.upload_media), uploadAudio, ctrl.upload);
router.post('/video', protect('admin'), authorize(PERMISSIONS.upload_media), uploadVideo, ctrl.upload);
router.post('/', protect('admin'), authorize(PERMISSIONS.upload_media), uploadAny, ctrl.upload);

module.exports = router;
