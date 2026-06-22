const categoryService = require('../services/category.service');
const activityLogService = require('../services/activityLog.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, active, archived, featured } = req.query;
  const result = await categoryService.getCategories({
    page: +page || 1,
    limit: +limit || 20,
    active: active === 'true' ? true : active === 'false' ? false : undefined,
    archived: archived === 'true',
    featured: featured === 'true' ? true : undefined,
  });
  sendSuccess(res, result, 'Categories retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  sendSuccess(res, category, 'Category retrieved');
});

exports.create = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.user?._id);
  await activityLogService.log({ user: req.user?._id, action: 'create', targetType: 'Category', targetId: category._id, description: `Created category ${category.name}`, ipAddress: req.ip });
  sendCreated(res, category, 'Category created');
});

exports.update = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body);
  await activityLogService.log({ user: req.user?._id, action: 'edit', targetType: 'Category', targetId: category._id, description: `Updated category ${category.name}`, ipAddress: req.ip });
  sendSuccess(res, category, 'Category updated');
});

exports.archive = asyncHandler(async (req, res) => {
  const category = await categoryService.archiveCategory(req.params.id);
  await activityLogService.log({ user: req.user?._id, action: 'archive', targetType: 'Category', targetId: category._id, description: `Archived category ${category.name}`, ipAddress: req.ip });
  sendSuccess(res, category, 'Category archived');
});

exports.restore = asyncHandler(async (req, res) => {
  const category = await categoryService.restoreCategory(req.params.id);
  await activityLogService.log({ user: req.user?._id, action: 'restore', targetType: 'Category', targetId: category._id, description: `Restored category ${category.name}`, ipAddress: req.ip });
  sendSuccess(res, category, 'Category restored');
});

exports.reorder = asyncHandler(async (req, res) => {
  const categories = await categoryService.reorderCategories(req.body.orders);
  sendSuccess(res, categories, 'Categories reordered');
});

exports.remove = asyncHandler(async (req, res) => {
  const category = await categoryService.deleteCategory(req.params.id);
  await activityLogService.log({ user: req.user?._id, action: 'delete', targetType: 'Category', targetId: category._id, description: `Deleted category ${category.name}`, ipAddress: req.ip });
  sendSuccess(res, null, 'Category deleted');
});
