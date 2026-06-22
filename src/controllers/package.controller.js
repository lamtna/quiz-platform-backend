const packageService = require('../services/package.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');

exports.getAll = asyncHandler(async (req, res) => {
  const activeOnly = req.query.active === 'true';
  const packages = await packageService.getPackages({ activeOnly });
  sendSuccess(res, packages, 'Packages retrieved');
});

exports.getOne = asyncHandler(async (req, res) => {
  const pkg = await packageService.getPackageById(req.params.id);
  sendSuccess(res, pkg, 'Package retrieved');
});

exports.create = asyncHandler(async (req, res) => {
  const pkg = await packageService.createPackage(req.body);
  sendCreated(res, pkg, 'Package created');
});

exports.update = asyncHandler(async (req, res) => {
  const pkg = await packageService.updatePackage(req.params.id, req.body);
  sendSuccess(res, pkg, 'Package updated');
});

exports.remove = asyncHandler(async (req, res) => {
  await packageService.deletePackage(req.params.id);
  sendSuccess(res, null, 'Package deleted');
});
