const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    unit: { type: String, default: 'pcs' }, // pcs, kg, litre, etc.
    costPrice: { type: Number, default: 0 },
    sellingPrice: { type: Number, required: true },
    stockQuantity: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
