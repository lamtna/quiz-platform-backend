const Admin = require('../models/Admin');
const Role = require('../models/Role');
const ApiError = require('../utils/ApiError');

const getAllAdmins = async ({ page = 1, limit = 20 } = {}) => {
  const skip = (page - 1) * limit;
  const [admins, total] = await Promise.all([
    Admin.find().populate('role', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Admin.countDocuments(),
  ]);
  return { admins, total, page, limit, pages: Math.ceil(total / limit) };
};

const getAdminById = async (id) => {
  const admin = await Admin.findById(id).populate('role');
  if (!admin) throw new ApiError(404, 'Admin not found');
  return admin;
};

const createAdmin = async (data) => {
  const role = await Role.findById(data.roleId);
  if (!role) throw new ApiError(404, 'Role not found');

  const existing = await Admin.findOne({ email: data.email });
  if (existing) throw new ApiError(409, 'Email already exists');

  const admin = await Admin.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.roleId,
  });

  return Admin.findById(admin._id).populate('role');
};

const updateAdmin = async (id, data) => {
  const admin = await Admin.findById(id);
  if (!admin) throw new ApiError(404, 'Admin not found');

  if (data.roleId) {
    const role = await Role.findById(data.roleId);
    if (!role) throw new ApiError(404, 'Role not found');
    admin.role = data.roleId;
  }

  if (data.name) admin.name = data.name;
  if (data.email) admin.email = data.email;
  if (typeof data.isActive === 'boolean') admin.isActive = data.isActive;

  await admin.save();
  return Admin.findById(id).populate('role');
};

const deleteAdmin = async (id, requestingAdminId) => {
  if (id === requestingAdminId.toString()) {
    throw new ApiError(400, 'Cannot delete your own account');
  }
  const admin = await Admin.findByIdAndDelete(id);
  if (!admin) throw new ApiError(404, 'Admin not found');
  return admin;
};

module.exports = { getAllAdmins, getAdminById, createAdmin, updateAdmin, deleteAdmin };
