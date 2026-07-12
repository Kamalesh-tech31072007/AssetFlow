const bcrypt = require('bcrypt');
const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getProfile, updateProfile, updatePassword } = require('../services/employeeService');

const getProfileData = asyncHandler(async (req, res) => {
  const profile = await getProfile(req.user.id);
  return successResponse(res, 'Profile retrieved successfully', profile, 200);
});

const updateProfileData = asyncHandler(async (req, res) => {
  const profile = await updateProfile(req.user.id, {
    full_name: req.body.fullName,
    phone: req.body.phone,
    department_id: req.body.departmentId,
    profile_photo: req.body.profilePhoto,
  });
  return successResponse(res, 'Profile updated successfully', profile, 200);
});

const updatePasswordData = asyncHandler(async (req, res) => {
  const passwordHash = await bcrypt.hash(req.body.newPassword, 10);
  await updatePassword(req.user.id, passwordHash);
  return successResponse(res, 'Password updated successfully', {}, 200);
});

module.exports = { getProfileData, updateProfileData, updatePasswordData };
