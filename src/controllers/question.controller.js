const questionService = require('../services/question.service');
const activityLogService = require('../services/activityLog.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, category, archived, active } = req.query;
  const result = await questionService.getQuestions({
    page: +page || 1,
    limit: +limit || 20,
    category,
    archived: archived === 'true',
    active: active === 'true' ? true : active === 'false' ? false : undefined,
  });
  sendSuccess(res, result, 'Questions retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const question = await questionService.getQuestionById(req.params.id);
  sendSuccess(res, question, 'Question retrieved');
});

exports.create = asyncHandler(async (req, res) => {
  const question = await questionService.createQuestion(req.body, req.user._id);
  await activityLogService.log({ user: req.user._id, action: 'create', targetType: 'Question', targetId: question._id, description: `Created question`, ipAddress: req.ip });
  sendCreated(res, question, 'Question created');
});

exports.update = asyncHandler(async (req, res) => {
  const question = await questionService.updateQuestion(req.params.id, req.body);
  await activityLogService.log({ user: req.user._id, action: 'edit', targetType: 'Question', targetId: question._id, description: `Updated question`, ipAddress: req.ip });
  sendSuccess(res, question, 'Question updated');
});

exports.archive = asyncHandler(async (req, res) => {
  const question = await questionService.archiveQuestion(req.params.id);
  await activityLogService.log({ user: req.user._id, action: 'archive', targetType: 'Question', targetId: question._id, description: `Archived question`, ipAddress: req.ip });
  sendSuccess(res, question, 'Question archived');
});

exports.restore = asyncHandler(async (req, res) => {
  const question = await questionService.restoreQuestion(req.params.id);
  await activityLogService.log({ user: req.user._id, action: 'restore', targetType: 'Question', targetId: question._id, description: `Restored question`, ipAddress: req.ip });
  sendSuccess(res, question, 'Question restored');
});

exports.remove = asyncHandler(async (req, res) => {
  await questionService.deleteQuestion(req.params.id);
  await activityLogService.log({ user: req.user._id, action: 'delete', targetType: 'Question', targetId: req.params.id, description: `Deleted question`, ipAddress: req.ip });
  sendSuccess(res, null, 'Question deleted');
});
