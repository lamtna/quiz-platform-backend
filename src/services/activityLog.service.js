const ActivityLog = require('../models/ActivityLog');

const log = async ({ user, userModel = 'Admin', action, targetType = '', targetId = null, description = '', ipAddress = '' }) => {
  try {
    await ActivityLog.create({ user, userModel, action, targetType, targetId, description, ipAddress });
  } catch (err) {
    // Logging should never crash the main request
    console.error('ActivityLog error:', err.message);
  }
};

const getLogs = async ({ page = 1, limit = 20, action, userModel } = {}) => {
  const filter = {};
  if (action) filter.action = action;
  if (userModel) filter.userModel = userModel;

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    ActivityLog.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ActivityLog.countDocuments(filter),
  ]);

  return { logs, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { log, getLogs };
