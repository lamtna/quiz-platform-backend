const Payment = require('../models/Payment');
const Order = require('../models/Order');
const orderService = require('./order.service');
const ApiError = require('../utils/ApiError');

const initiatePayment = async (orderId, customerId) => {
  const order = await Order.findOne({ _id: orderId, customer: customerId });
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status !== 'Pending') throw new ApiError(400, 'Order is not pending');

  const payment = await Payment.create({
    order: orderId,
    amount: order.finalPrice,
    method: order.paymentMethod,
    status: 'initiated',
    gatewayProvider: order.paymentMethod,
  });

  // NOTE: Future gateway integrations (BenefitPay, Stripe, etc.) would be
  // called here. For now we simulate a successful payment for development.
  return { payment, redirectUrl: null, message: 'Payment initiated. Use /confirm to simulate success.' };
};

const confirmPayment = async (paymentId, gatewayTransactionId = 'SIMULATED') => {
  const payment = await Payment.findById(paymentId).populate('order');
  if (!payment) throw new ApiError(404, 'Payment not found');

  payment.status = 'success';
  payment.gatewayTransactionId = gatewayTransactionId;
  await payment.save();

  await orderService.markOrderPaid(payment.order._id);

  return payment;
};

const getPaymentsByOrder = async (orderId) => {
  return Payment.find({ order: orderId }).sort({ createdAt: -1 });
};

const getAllPayments = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [payments, total] = await Promise.all([
    Payment.find().populate({ path: 'order', populate: { path: 'customer', select: 'name email' } }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Payment.countDocuments(),
  ]);
  return { payments, total, page, limit, pages: Math.ceil(total / limit) };
};

module.exports = { initiatePayment, confirmPayment, getPaymentsByOrder, getAllPayments };
