const ApiError = require('../utils/ApiError');

const authorize = (...permissions) => {
  return (req, res, next) => {
    if (!req.user || req.userType !== 'admin') {
      return next(new ApiError(403, 'Admin access required'));
    }

    const adminPermissions = req.user.role?.permissions || [];

    const hasPermission = permissions.every((p) => adminPermissions.includes(p));

    if (!hasPermission) {
      return next(new ApiError(403, 'Insufficient permissions'));
    }

    next();
  };
};

module.exports = { authorize };
