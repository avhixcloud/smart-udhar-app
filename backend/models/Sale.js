const mongoose = require('mongoose');

const saleItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true }, // snapshot of product name at time of sale
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true }, // snapshot of selling price
    lineTotal: { type: Number, required: true },
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    items: { type: [saleItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    // How much of this sale was paid immediately (cash/UPI) at time of sale
    amountPaidNow: { type: Number, required: true, default: 0 },
    // The rest goes on udhar. udharAmount = totalAmount - amountPaidNow
    udharAmount: { type: Number, required: true, default: 0 },
    paymentStatus: {
      type: String,
      enum: ['paid', 'partial', 'udhar'],
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sale', saleSchema);
