class Booking {
  constructor({ id, resourceId, resourceName, userId, bookingDate, startTime, endTime, purpose, status }) {
    this.id = id;
    this.resourceId = resourceId;
    this.resourceName = resourceName;
    this.userId = userId;
    this.bookingDate = bookingDate;
    this.startTime = startTime;
    this.endTime = endTime;
    this.purpose = purpose;
    this.status = status;
  }
}

module.exports = Booking;
