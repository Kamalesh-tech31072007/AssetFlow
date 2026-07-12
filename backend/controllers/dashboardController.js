const { asyncHandler, successResponse } = require('../utils/responses');
const { getDashboardSummary } = require('../services/employeeService');

const getDashboard = asyncHandler(async (req, res) => {
  const summary = await getDashboardSummary(req.user.id);
  return successResponse(res, 'Dashboard data retrieved', summary, 200);
});

module.exports = { getDashboard };
