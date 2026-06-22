const { verifyAccessToken } = require('../utils/generateTokens');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');

const protect = (userType = 'admin') =>
  asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    if (userType === 'admin') {
      const admin = await Admin.findById(decoded.id).populate('role');
      if (!admin || !admin.isActive) throw new ApiError(401, 'Unauthorized');
      req.user = admin;
      req.userType = 'admin';
    } else if (userType === 'customer') {
      const customer = await Customer.findById(decoded.id);
      if (!customer || !customer.isActive) throw new ApiError(401, 'Unauthorized');
      req.user = customer;
      req.userType = 'customer';
    }

    next();
  });

const protectAny = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'No token provided');
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyAccessToken(token);

  if (decoded.type === 'admin') {
    const admin = await Admin.findById(decoded.id).populate('role');
    if (!admin || !admin.isActive) throw new ApiError(401, 'Unauthorized');
    req.user = admin;
    req.userType = 'admin';
  } else {
    const customer = await Customer.findById(decoded.id);
    if (!customer || !customer.isActive) throw new ApiError(401, 'Unauthorized');
    req.user = customer;
    req.userType = 'customer';
  }

  next();
});

module.exports = { protect, protectAny };
