const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: err.message, errors: [err.message] });
  }

  if (err.code === '23505') {
    return res.status(409).json({ success: false, message: 'Conflict with existing resource', errors: [err.detail] });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({ success: false, message: err.message, errors: [err.message] });
  }

  return res.status(500).json({ success: false, message: 'Internal server error', errors: [] });
};

module.exports = { errorHandler };
