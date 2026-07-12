const successResponse = (res, message, data = {}, statusCode = 200) => {
  return res.status(statusCode).json({ success: true, message, data });
};

const errorResponse = (res, message, errors = [], statusCode = 400) => {
  return res.status(statusCode).json({ success: false, message, errors });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = { successResponse, errorResponse, asyncHandler };
