const adminService = require('../services/admin.service');
const activityLogService = require('../services/activityLog.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await adminService.getAllAdmins({ page: +page || 1, limit: +limit || 20 });
  sendSuccess(res, result, 'Admins retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const admin = await adminService.getAdminById(req.params.id);
  sendSuccess(res, admin, 'Admin retrieved');
});

exports.create = asyncHandler(async (req, res) => {
  const admin = await adminService.createAdmin(req.body);
  await activityLogService.log({ user: req.user._id, action: 'create', targetType: 'Admin', targetId: admin._id, description: `Created admin ${admin.email}`, ipAddress: req.ip });
  sendCreated(res, admin, 'Admin created');
});

exports.update = asyncHandler(async (req, res) => {
  const admin = await adminService.updateAdmin(req.params.id, req.body);
  await activityLogService.log({ user: req.user._id, action: 'edit', targetType: 'Admin', targetId: admin._id, description: `Updated admin ${admin.email}`, ipAddress: req.ip });
  sendSuccess(res, admin, 'Admin updated');
});

exports.remove = asyncHandler(async (req, res) => {
  const admin = await adminService.deleteAdmin(req.params.id, req.user._id);
  await activityLogService.log({ user: req.user._id, action: 'delete', targetType: 'Admin', targetId: admin._id, description: `Deleted admin ${admin.email}`, ipAddress: req.ip });
  sendSuccess(res, null, 'Admin deleted');
});
