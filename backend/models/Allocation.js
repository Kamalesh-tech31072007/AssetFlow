class Allocation {
  constructor({ id, assetId, userId, allocatedDate, dueDate, status, notes }) {
    this.id = id;
    this.assetId = assetId;
    this.userId = userId;
    this.allocatedDate = allocatedDate;
    this.dueDate = dueDate;
    this.status = status;
    this.notes = notes;
  }
}

module.exports = Allocation;
