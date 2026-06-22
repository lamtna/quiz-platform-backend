const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { admin, accessToken, refreshToken } = await authService.adminLogin(email, password, req.ip);
  sendSuccess(res, { admin, accessToken, refreshToken }, 'Login successful');
});

exports.adminRefresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.adminRefreshToken(refreshToken);
  sendSuccess(res, tokens, 'Tokens refreshed');
});

exports.adminLogout = asyncHandler(async (req, res) => {
  await authService.adminLogout(req.user._id);
  sendSuccess(res, null, 'Logged out successfully');
});

exports.adminMe = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user, 'Profile retrieved');
});
