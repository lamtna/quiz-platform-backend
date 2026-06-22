const Question = require('../models/Question');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');

const getQuestions = async ({ page = 1, limit = 20, category, archived = false, active } = {}) => {
  const filter = { isArchived: archived };
  if (category) filter.category = category;
  if (typeof active === 'boolean') filter.isActive = active;

  const skip = (page - 1) * limit;
  const [questions, total] = await Promise.all([
    Question.find(filter).populate('category', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Question.countDocuments(filter),
  ]);
  return { questions, total, page, limit, pages: Math.ceil(total / limit) };
};

const getQuestionById = async (id) => {
  const question = await Question.findById(id).populate('category', 'name');
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const createQuestion = async (data, adminId) => {
  const category = await Category.findById(data.category);
  if (!category) throw new ApiError(404, 'Category not found');
  return Question.create({ ...data, createdBy: adminId });
};

const updateQuestion = async (id, data) => {
  if (data.category) {
    const category = await Category.findById(data.category);
    if (!category) throw new ApiError(404, 'Category not found');
  }
  const question = await Question.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const archiveQuestion = async (id) => {
  const question = await Question.findByIdAndUpdate(id, { isArchived: true }, { new: true });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const restoreQuestion = async (id) => {
  const question = await Question.findByIdAndUpdate(id, { isArchived: false }, { new: true });
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const deleteQuestion = async (id) => {
  const question = await Question.findByIdAndDelete(id);
  if (!question) throw new ApiError(404, 'Question not found');
  return question;
};

const incrementTimesOpened = async (id) => {
  await Question.findByIdAndUpdate(id, { $inc: { timesOpened: 1 } });
};

module.exports = {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  archiveQuestion,
  restoreQuestion,
  deleteQuestion,
  incrementTimesOpened,
};
