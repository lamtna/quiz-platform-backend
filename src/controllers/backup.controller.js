const backupService = require('../services/backup.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.export = asyncHandler(async (req, res) => {
  const { type = 'full' } = req.query;
  const result = await backupService.exportBackup(type, req.user._id);
  sendCreated(res, result, 'Backup created');
});

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await backupService.getBackups({ page: +page || 1, limit: +limit || 20 });
  sendSuccess(res, result, 'Backups retrieved');
});
