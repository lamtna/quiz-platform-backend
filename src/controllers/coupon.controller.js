const couponService = require('../services/coupon.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const { page, limit } = req.query;
  const result = await couponService.getCoupons({ page: +page || 1, limit: +limit || 20 });
  sendSuccess(res, result, 'Coupons retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const coupon = await couponService.getCouponById(req.params.id);
  sendSuccess(res, coupon, 'Coupon retrieved');
});

exports.create = asyncHandler(async (req, res) => {
  const coupon = await couponService.createCoupon(req.body);
  sendCreated(res, coupon, 'Coupon created');
});

exports.update = asyncHandler(async (req, res) => {
  const coupon = await couponService.updateCoupon(req.params.id, req.body);
  sendSuccess(res, coupon, 'Coupon updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await couponService.deleteCoupon(req.params.id);
  sendSuccess(res, null, 'Coupon deleted');
});

exports.validate = asyncHandler(async (req, res) => {
  const { code, packageId } = req.body;
  const result = await couponService.validateCoupon(code, packageId);
  sendSuccess(res, {
    originalPrice: result.originalPrice,
    discountAmount: result.discountAmount,
    finalPrice: result.finalPrice,
    coupon: { code: result.coupon.code, type: result.coupon.type, value: result.coupon.value },
  }, 'Coupon is valid');
});
