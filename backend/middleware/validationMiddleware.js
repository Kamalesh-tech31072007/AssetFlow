const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responses');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return errorResponse(res, 'Validation failed', errors.array().map((e) => e.msg), 400);
  }
  next();
};

module.exports = { validate };
