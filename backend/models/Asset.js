class Asset {
  constructor({ id, name, category, sku, purchaseDate, cost, location, status, assignedTo, imageUrl }) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.sku = sku;
    this.purchaseDate = purchaseDate;
    this.cost = cost;
    this.location = location;
    this.status = status;
    this.assignedTo = assignedTo;
    this.imageUrl = imageUrl;
  }
}

module.exports = Asset;
