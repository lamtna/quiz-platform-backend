const uploadService = require('../services/upload.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendCreated } = require('../utils/ApiResponse');
const ApiError = require('../utils/ApiError');

exports.upload = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'No file provided');
  const result = await uploadService.uploadFile(req.file);
  sendCreated(res, result, 'File uploaded successfully');
});
