const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getMyReturnRequests, getAssetById, createReturnRequest, getReturnRequestById } = require('../services/employeeService');

const listReturns = asyncHandler(async (req, res) => {
  const returns = await getMyReturnRequests(req.user.id);
  return successResponse(res, 'Return requests retrieved successfully', returns, 200);
});

const create = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.body.assetId);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }
  if (asset.assigned_to !== req.user.id) {
    return errorResponse(res, 'Access denied', [], 403);
  }

  const returnRequest = await createReturnRequest({
    assetId: asset.id,
    assetName: asset.name,
    userId: req.user.id,
    reason: req.body.reason,
    conditionNotes: req.body.conditionNotes,
    photoUrl: req.body.photoUrl,
  });
  return successResponse(res, 'Return request created', returnRequest, 201);
});

const getStatus = asyncHandler(async (req, res) => {
  const returnRequest = await getReturnRequestById(req.params.id, req.user.id);
  if (!returnRequest) {
    return errorResponse(res, 'Return request not found', [], 404);
  }
  return successResponse(res, 'Return status retrieved', returnRequest, 200);
});

module.exports = { listReturns, create, getStatus };
