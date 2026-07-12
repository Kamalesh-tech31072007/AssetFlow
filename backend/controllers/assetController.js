const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getMyAssets, getAssetById, createTransferRequest, createReturnRequest } = require('../services/employeeService');

const listAssets = asyncHandler(async (req, res) => {
  const assets = await getMyAssets(req.user.id);
  return successResponse(res, 'Assets retrieved successfully', assets, 200);
});

const getAssetDetails = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.params.id);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }
  if (asset.assigned_to !== req.user.id) {
    return errorResponse(res, 'Access denied', [], 403);
  }
  return successResponse(res, 'Asset detail retrieved', asset, 200);
});

const requestTransfer = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.body.assetId);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }
  if (asset.assigned_to !== req.user.id) {
    return errorResponse(res, 'Access denied', [], 403);
  }

  const inserted = await createTransferRequest({
    assetId: asset.id,
    assetName: asset.name,
    fromUserId: req.user.id,
    fromUserName: req.user.full_name,
    toUserId: req.body.toUserId,
    toUserName: req.body.toUserName,
  });
  return successResponse(res, 'Transfer request submitted', inserted, 201);
});

const requestReturn = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.body.assetId);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }
  if (asset.assigned_to !== req.user.id) {
    return errorResponse(res, 'Access denied', [], 403);
  }

  const inserted = await createReturnRequest({
    assetId: asset.id,
    assetName: asset.name,
    userId: req.user.id,
    reason: req.body.reason || '',
    conditionNotes: req.body.conditionNotes || '',
    photoUrl: req.body.photoUrl || null,
  });
  return successResponse(res, 'Return request submitted', inserted, 201);
});

module.exports = { listAssets, getAssetDetails, requestTransfer, requestReturn };
