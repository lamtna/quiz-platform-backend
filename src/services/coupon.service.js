const Coupon = require('../models/Coupon');
const Package = require('../models/Package');
const ApiError = require('../utils/ApiError');

const getCoupons = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [coupons, total] = await Promise.all([
    Coupon.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Coupon.countDocuments(),
  ]);
  return { coupons, total, page, limit, pages: Math.ceil(total / limit) };
};

const getCouponById = async (id) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  return coupon;
};

const createCoupon = async (data) => {
  const existing = await Coupon.findOne({ code: data.code.toUpperCase() });
  if (existing) throw new ApiError(409, 'Coupon code already exists');
  return Coupon.create({ ...data, code: data.code.toUpperCase() });
};

const updateCoupon = async (id, data) => {
  const coupon = await Coupon.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  return coupon;
};

const deleteCoupon = async (id) => {
  const coupon = await Coupon.findByIdAndDelete(id);
  if (!coupon) throw new ApiError(404, 'Coupon not found');
  return coupon;
};

const validateCoupon = async (code, packageId) => {
  const pkg = await Package.findById(packageId);
  if (!pkg || !pkg.isActive) throw new ApiError(404, 'Package not found or inactive');

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (!coupon) throw new ApiError(404, 'Coupon not found');

  const validity = coupon.isValid();
  if (!validity.valid) throw new ApiError(400, validity.reason);

  const originalPrice = pkg.price;
  let discountAmount = 0;

  if (coupon.type === 'percentage') {
    discountAmount = (originalPrice * coupon.value) / 100;
  } else {
    discountAmount = Math.min(coupon.value, originalPrice);
  }

  const finalPrice = Math.max(0, originalPrice - discountAmount);

  return { coupon, originalPrice, discountAmount, finalPrice };
};

module.exports = { getCoupons, getCouponById, createCoupon, updateCoupon, deleteCoupon, validateCoupon };
