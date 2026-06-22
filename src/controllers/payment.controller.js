const paymentService = require('../services/payment.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.initiate = asyncHandler(async (req, res) => {
  const result = await paymentService.initiatePayment(req.params.orderId, req.user._id);
  sendCreated(res, result, 'Payment initiated');
});

exports.confirm = asyncHandler(async (req, res) => {
  const payment = await paymentService.confirmPayment(req.params.paymentId, req.body.gatewayTransactionId);
  sendSuccess(res, payment, 'Payment confirmed');
});

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await paymentService.getAllPayments({ page: +page || 1, limit: +limit || 20 });
  sendSuccess(res, result, 'Payments retrieved');
});
