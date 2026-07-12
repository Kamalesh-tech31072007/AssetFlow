class TransferRequest {
  constructor({ id, assetId, assetName, fromUserId, fromUserName, toUserId, toUserName, requestDate, status }) {
    this.id = id;
    this.assetId = assetId;
    this.assetName = assetName;
    this.fromUserId = fromUserId;
    this.fromUserName = fromUserName;
    this.toUserId = toUserId;
    this.toUserName = toUserName;
    this.requestDate = requestDate;
    this.status = status;
  }
}

module.exports = TransferRequest;
