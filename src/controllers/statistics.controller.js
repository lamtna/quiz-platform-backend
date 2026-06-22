const statisticsService = require('../services/statistics.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

exports.dashboard = asyncHandler(async (req, res) => {
  const data = await statisticsService.getDashboard();
  sendSuccess(res, data, 'Dashboard statistics retrieved');
});
