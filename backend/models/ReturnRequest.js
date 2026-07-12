class ReturnRequest {
  constructor({ id, assetId, assetName, userId, reason, conditionNotes, photoUrl, requestDate, status }) {
    this.id = id;
    this.assetId = assetId;
    this.assetName = assetName;
    this.userId = userId;
    this.reason = reason;
    this.conditionNotes = conditionNotes;
    this.photoUrl = photoUrl;
    this.requestDate = requestDate;
    this.status = status;
  }
}

module.exports = ReturnRequest;
