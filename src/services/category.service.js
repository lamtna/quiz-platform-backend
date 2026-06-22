const Category = require('../models/Category');
const Question = require('../models/Question');
const ApiError = require('../utils/ApiError');

const getCategories = async ({ page = 1, limit = 20, active, archived = false, featured } = {}) => {
  const filter = { isArchived: archived };
  if (typeof active === 'boolean') filter.isActive = active;
  if (typeof featured === 'boolean') filter.isFeatured = featured;

  const skip = (page - 1) * limit;
  const [categories, total] = await Promise.all([
    Category.find(filter).sort({ displayOrder: 1, createdAt: -1 }).skip(skip).limit(limit),
    Category.countDocuments(filter),
  ]);
  return { categories, total, page, limit, pages: Math.ceil(total / limit) };
};

const getCategoryById = async (id) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

const createCategory = async (data, adminId) => {
  const existing = await Category.findOne({ name: data.name });
  if (existing) throw new ApiError(409, 'Category name already exists');
  return Category.create({ ...data, createdBy: adminId });
};

const updateCategory = async (id, data) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, 'Category not found');
  Object.assign(category, data);
  await category.save();
  return category;
};

const archiveCategory = async (id) => {
  const category = await Category.findByIdAndUpdate(id, { isArchived: true }, { new: true });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

const restoreCategory = async (id) => {
  const category = await Category.findByIdAndUpdate(id, { isArchived: false }, { new: true });
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

const reorderCategories = async (orders) => {
  const ops = orders.map(({ id, displayOrder }) => ({
    updateOne: { filter: { _id: id }, update: { displayOrder } },
  }));
  await Category.bulkWrite(ops);
  return Category.find({ isArchived: false }).sort({ displayOrder: 1 });
};

const deleteCategory = async (id) => {
  const count = await Question.countDocuments({ category: id });
  if (count > 0) throw new ApiError(400, `Cannot delete category with ${count} questions. Archive it instead.`);
  const category = await Category.findByIdAndDelete(id);
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  archiveCategory,
  restoreCategory,
  reorderCategories,
  deleteCategory,
};
