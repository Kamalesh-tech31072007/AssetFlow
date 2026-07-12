const { asyncHandler, successResponse, errorResponse } = require('../utils/responses');
const { getMyMaintenanceRequests, getAssetById, createMaintenanceRequest, getMaintenanceRequestById } = require('../services/employeeService');

const listMaintenance = asyncHandler(async (req, res) => {
  const requests = await getMyMaintenanceRequests(req.user.id);
  return successResponse(res, 'Maintenance requests retrieved successfully', requests, 200);
});

const create = asyncHandler(async (req, res) => {
  const asset = await getAssetById(req.body.assetId);
  if (!asset) {
    return errorResponse(res, 'Asset not found', [], 404);
  }

  const request = await createMaintenanceRequest({
    assetId: asset.id,
    assetName: asset.name,
    userId: req.user.id,
    issue: req.body.issue,
    priority: req.body.priority,
    photoUrl: req.body.photoUrl,
  });
  return successResponse(res, 'Maintenance request submitted', request, 201);
});

const getStatus = asyncHandler(async (req, res) => {
  const maintenanceRequest = await getMaintenanceRequestById(req.params.id, req.user.id);
  if (!maintenanceRequest) {
    return errorResponse(res, 'Maintenance request not found', [], 404);
  }
  return successResponse(res, 'Maintenance status retrieved', maintenanceRequest, 200);
});

module.exports = { listMaintenance, create, getStatus };
