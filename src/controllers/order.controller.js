const orderService = require('../services/order.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.create = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user._id, req.body);
  sendCreated(res, order, 'Order created');
});

exports.myOrders = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await orderService.getCustomerOrders(req.user._id, { page: +page || 1, limit: +limit || 20 });
  sendSuccess(res, result, 'Orders retrieved');
});

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;
  const result = await orderService.getAllOrders({ page: +page || 1, limit: +limit || 20, status });
  sendSuccess(res, result, 'Orders retrieved');
});
