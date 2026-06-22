const Order = require('../models/Order');
const Package = require('../models/Package');
const Customer = require('../models/Customer');
const couponService = require('./coupon.service');
const ApiError = require('../utils/ApiError');

const createOrder = async (customerId, { packageId, couponCode, paymentMethod }) => {
  const pkg = await Package.findById(packageId);
  if (!pkg || !pkg.isActive) throw new ApiError(404, 'Package not found or inactive');

  let originalPrice = pkg.price;
  let discountAmount = 0;
  let finalPrice = pkg.price;
  let couponId = null;

  if (couponCode && couponCode.trim() !== '') {
    const result = await couponService.validateCoupon(couponCode, packageId);
    originalPrice = result.originalPrice;
    discountAmount = result.discountAmount;
    finalPrice = result.finalPrice;
    couponId = result.coupon._id;
  }

  const order = await Order.create({
    customer: customerId,
    package: packageId,
    coupon: couponId,
    originalPrice,
    discountAmount,
    finalPrice,
    paymentMethod,
    status: 'Pending',
  });

  return Order.findById(order._id).populate('package').populate('coupon', 'code type value');
};

const getCustomerOrders = async (customerId, { page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const filter = { customer: customerId };
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('package').populate('coupon', 'code').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
};

const getAllOrders = async ({ page = 1, limit = 20, status } = {}) => {
  const filter = {};
  if (status) filter.status = status;
  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name email')
      .populate('package')
      .populate('coupon', 'code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);
  return { orders, total, page, limit, pages: Math.ceil(total / limit) };
};

const markOrderPaid = async (orderId) => {
  const order = await Order.findById(orderId).populate('package');
  if (!order) throw new ApiError(404, 'Order not found');
  if (order.status === 'Paid') throw new ApiError(400, 'Order already paid');

  order.status = 'Paid';
  await order.save();

  // Credit games balance
  await Customer.findByIdAndUpdate(order.customer, {
    $inc: { gamesBalance: order.package.gamesCount },
  });

  // Increment coupon usage if applied
  if (order.coupon) {
    const Coupon = require('../models/Coupon');
    await Coupon.findByIdAndUpdate(order.coupon, { $inc: { usageCount: 1 } });
  }

  return order;
};

module.exports = { createOrder, getCustomerOrders, getAllOrders, markOrderPaid };
