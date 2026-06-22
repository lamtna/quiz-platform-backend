const Question = require('../models/Question');
const Category = require('../models/Category');
const Game = require('../models/Game');
const Backup = require('../models/Backup');
const { uploadToCloudinary } = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

const exportBackup = async (type, adminId) => {
  let data = {};

  if (type === 'questions' || type === 'full') {
    data.questions = await Question.find().populate('category', 'name').lean();
  }
  if (type === 'categories' || type === 'full') {
    data.categories = await Category.find().lean();
  }
  if (type === 'games' || type === 'full') {
    data.games = await Game.find({ status: 'completed' }).lean();
  }

  const json = JSON.stringify(data, null, 2);
  const buffer = Buffer.from(json, 'utf-8');

  let fileUrl = '';
  if (process.env.CLOUDINARY_CLOUD_NAME) {
    const result = await uploadToCloudinary(buffer, {
      folder: 'quiz-platform/backups',
      resource_type: 'raw',
      public_id: `backup_${type}_${Date.now()}`,
    });
    fileUrl = result.secure_url;
  }

  const backup = await Backup.create({ type, fileUrl, createdBy: adminId });
  return { backup, data };
};

const getBackups = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [backups, total] = await Promise.all([
    Backup.find().populate('createdBy', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Backup.countDocuments(),
  ]);
  return { backups, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { exportBackup, getBackups };
