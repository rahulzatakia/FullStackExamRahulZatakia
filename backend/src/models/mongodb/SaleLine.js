const mongoose = require('mongoose');

const saleLineSchema = new mongoose.Schema(
  {
    orderId: { type: Number, required: true, index: true },
    userId: { type: Number, required: true, index: true },
    productId: { type: String, required: true },
    productName: { type: String, required: true },
    category: { type: String, required: true, index: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    lineTotal: { type: Number, required: true }
  },
  { timestamps: true }
);

/**
 * Revenue and units sold per category (MongoDB aggregation on recorded sales)
 */
saleLineSchema.statics.salesByCategory = function salesByCategory() {
  return this.aggregate([
    {
      $group: {
        _id: '$category',
        unitsSold: { $sum: '$quantity' },
        revenue: { $sum: '$lineTotal' }
      }
    },
    { $sort: { revenue: -1 } }
  ]);
};

const SaleLine = mongoose.model('SaleLine', saleLineSchema);

module.exports = SaleLine;
