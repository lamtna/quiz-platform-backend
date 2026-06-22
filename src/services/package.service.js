const Package = require('../models/Package');
const ApiError = require('../utils/ApiError');

const getPackages = async ({ activeOnly = false } = {}) => {
  const filter = activeOnly ? { isActive: true } : {};
  return Package.find(filter).sort({ gamesCount: 1 });
};

const getPackageById = async (id) => {
  const pkg = await Package.findById(id);
  if (!pkg) throw new ApiError(404, 'Package not found');
  return pkg;
};

const createPackage = async (data) => Package.create(data);

const updatePackage = async (id, data) => {
  const pkg = await Package.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  if (!pkg) throw new ApiError(404, 'Package not found');
  return pkg;
};

const deletePackage = async (id) => {
  const pkg = await Package.findByIdAndDelete(id);
  if (!pkg) throw new ApiError(404, 'Package not found');
  return pkg;
};

module.exports = { getPackages, getPackageById, createPackage, updatePackage, deletePackage };
