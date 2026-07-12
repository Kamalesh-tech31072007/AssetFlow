class MaintenanceRequest {
  constructor({ id, assetId, assetName, userId, issue, priority, status, photoUrl, reportedDate, resolvedDate }) {
    this.id = id;
    this.assetId = assetId;
    this.assetName = assetName;
    this.userId = userId;
    this.issue = issue;
    this.priority = priority;
    this.status = status;
    this.photoUrl = photoUrl;
    this.reportedDate = reportedDate;
    this.resolvedDate = resolvedDate;
  }
}

module.exports = MaintenanceRequest;
