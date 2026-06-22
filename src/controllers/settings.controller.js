const settingsService = require('../services/settings.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');

exports.get = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();
  sendSuccess(res, settings, 'Settings retrieved');
});

exports.update = asyncHandler(async (req, res) => {
  const settings = await settingsService.updateSettings(req.body);
  sendSuccess(res, settings, 'Settings updated');
});
