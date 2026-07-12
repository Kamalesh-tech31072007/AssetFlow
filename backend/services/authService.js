const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { users, createUser, getUserByEmail, getUserById } = require('./mockStore');

const hashPassword = async (password) => bcrypt.hash(password, 10);
const comparePassword = async (password, hash) => bcrypt.compare(password, hash);

const createToken = (user) => jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const registerUser = async ({ fullName, email, password, role = 'Employee', departmentId, phone }) => {
  if (getUserByEmail(email)) {
    const error = new Error('Email already registered');
    error.statusCode = 409;
    throw error;
  }

  const passwordHash = await hashPassword(password);
  const token = crypto.randomBytes(20).toString('hex');
  const user = createUser({ full_name: fullName, email, password_hash: passwordHash, role, department_id: departmentId || null, phone, profile_photo: null });
  user.email_verification_token = token;
  return { id: user.id, full_name: user.full_name, email: user.email, role: user.role, department_id: user.department_id, phone: user.phone, status: user.status, is_verified: user.is_verified };
};

const verifyEmail = async (token) => {
  const user = users.find((entry) => entry.email_verification_token === token);
  if (!user) {
    const error = new Error('Invalid verification token');
    error.statusCode = 404;
    throw error;
  }
  user.is_verified = true;
  user.email_verification_token = null;
  return true;
};

const loginUser = async ({ email, password }) => {
  const user = getUserByEmail(email);
  if (!user) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const isValid = await comparePassword(password, user.password_hash);
  if (!isValid) {
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    throw error;
  }

  const token = createToken(user);
  return { user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role, department_id: user.department_id, phone: user.phone, profile_photo: user.profile_photo, status: user.status, is_verified: user.is_verified }, token };
};

const requestPasswordReset = async (email) => {
  const user = getUserByEmail(email);
  if (!user) {
    return true;
  }

  const token = crypto.randomBytes(20).toString('hex');
  user.password_reset_token = token;
  user.password_reset_expires = new Date(Date.now() + 60 * 60 * 1000);
  return true;
};

const resetPassword = async ({ token, newPassword }) => {
  const user = users.find((entry) => entry.password_reset_token === token && entry.password_reset_expires && entry.password_reset_expires > new Date());
  if (!user) {
    const error = new Error('Invalid or expired reset token');
    error.statusCode = 400;
    throw error;
  }

  user.password_hash = await hashPassword(newPassword);
  user.password_reset_token = null;
  user.password_reset_expires = null;
  return true;
};

module.exports = { registerUser, verifyEmail, loginUser, requestPasswordReset, resetPassword };
