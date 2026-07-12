const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getMyTransferRequests, getAssetById, createTransferRequest, getTransferRequestById } = require('../services/employeeService');

const listTransfers = asyncHandler(async (req, res) => {
  const transfers = await getMyTransferRequests(req.user.id);
  return successResponse(res, 'Transfer requests retrieved successfully', transfers, 200);
});

const create = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.body.assetId);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }
  if (asset.assigned_to !== req.user.id) {
    return errorResponse(res, 'Access denied', [], 403);
  }

  const transfer = await createTransferRequest({
    assetId: asset.id,
    assetName: asset.name,
    fromUserId: req.user.id,
    fromUserName: req.user.full_name,
    toUserId: req.body.toUserId,
    toUserName: req.body.toUserName,
  });
  return successResponse(res, 'Transfer request created', transfer, 201);
});

const getStatus = asyncHandler(async (req, res) => {
  const transferRequest = await getTransferRequestById(req.params.id, req.user.id);
  if (!transferRequest) {
    return errorResponse(res, 'Transfer request not found', [], 404);
  }
  return successResponse(res, 'Transfer status retrieved', transferRequest, 200);
});

module.exports = { listTransfers, create, getStatus };
