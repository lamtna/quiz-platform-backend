const activityLogService = require('../services/activityLog.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, action, userModel } = req.query;
  const result = await activityLogService.getLogs({ page: +page || 1, limit: +limit || 20, action, userModel });
  sendSuccess(res, result, 'Activity logs retrieved');
});
