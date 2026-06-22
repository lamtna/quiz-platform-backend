const Admin = require('../models/Admin');
const Customer = require('../models/Customer');
const { generateAccessToken, generateRefreshToken, hashToken, verifyRefreshToken } = require('../utils/generateTokens');
const ApiError = require('../utils/ApiError');
const activityLogService = require('./activityLog.service');

const adminLogin = async (email, password, ipAddress) => {
  const admin = await Admin.findOne({ email, isActive: true }).select('+password').populate('role');
  if (!admin) throw new ApiError(401, 'Invalid credentials');

  const isMatch = await admin.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');

  const payload = { id: admin._id, type: 'admin', role: admin.role.name };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  admin.refreshTokenHash = hashToken(refreshToken);
  admin.lastLoginAt = new Date();
  await admin.save();

  await activityLogService.log({
    user: admin._id,
    userModel: 'Admin',
    action: 'login',
    targetType: 'Admin',
    targetId: admin._id,
    description: `Admin ${admin.email} logged in`,
    ipAddress,
  });

  return { admin, accessToken, refreshToken };
};

const adminRefreshToken = async (refreshToken) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const admin = await Admin.findById(decoded.id).select('+refreshTokenHash').populate('role');
  if (!admin || !admin.isActive) throw new ApiError(401, 'Unauthorized');

  if (admin.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Refresh token has been used or invalidated');
  }

  const payload = { id: admin._id, type: 'admin', role: admin.role.name };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  admin.refreshTokenHash = hashToken(newRefreshToken);
  await admin.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

const adminLogout = async (adminId) => {
  await Admin.findByIdAndUpdate(adminId, { refreshTokenHash: null });
};

const customerRegister = async (data) => {
  const existing = await Customer.findOne({ email: data.email });
  if (existing) throw new ApiError(409, 'Email already registered');

  const customer = await Customer.create(data);
  const payload = { id: customer._id, type: 'customer' };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  customer.refreshTokenHash = hashToken(refreshToken);
  await customer.save();

  return { customer, accessToken, refreshToken };
};

const customerLogin = async (email, password, ipAddress) => {
  const customer = await Customer.findOne({ email, isActive: true }).select('+password');
  if (!customer) throw new ApiError(401, 'Invalid credentials');

  const isMatch = await customer.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid credentials');

  const payload = { id: customer._id, type: 'customer' };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  customer.refreshTokenHash = hashToken(refreshToken);
  await customer.save();

  return { customer, accessToken, refreshToken };
};

const customerRefreshToken = async (refreshToken) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const customer = await Customer.findById(decoded.id).select('+refreshTokenHash');
  if (!customer || !customer.isActive) throw new ApiError(401, 'Unauthorized');

  if (customer.refreshTokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, 'Refresh token has been used or invalidated');
  }

  const payload = { id: customer._id, type: 'customer' };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  customer.refreshTokenHash = hashToken(newRefreshToken);
  await customer.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

const customerLogout = async (customerId) => {
  await Customer.findByIdAndUpdate(customerId, { refreshTokenHash: null });
};

module.exports = {
  adminLogin,
  adminRefreshToken,
  adminLogout,
  customerRegister,
  customerLogin,
  customerRefreshToken,
  customerLogout,
};
