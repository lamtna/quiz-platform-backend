const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.register = asyncHandler(async (req, res) => {
  const { customer, accessToken, refreshToken } = await authService.customerRegister(req.body);
  sendCreated(res, { customer, accessToken, refreshToken }, 'Registration successful');
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { customer, accessToken, refreshToken } = await authService.customerLogin(email, password, req.ip);
  sendSuccess(res, { customer, accessToken, refreshToken }, 'Login successful');
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await authService.customerRefreshToken(refreshToken);
  sendSuccess(res, tokens, 'Tokens refreshed');
});

exports.logout = asyncHandler(async (req, res) => {
  await authService.customerLogout(req.user._id);
  sendSuccess(res, null, 'Logged out successfully');
});

exports.me = asyncHandler(async (req, res) => {
  sendSuccess(res, req.user, 'Profile retrieved');
});
