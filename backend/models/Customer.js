const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, trim: true },
    // Running balance the customer owes this shop. Increases on udhar sale, decreases on payment.
    outstandingBalance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

customerSchema.index({ shop: 1, phone: 1 });

module.exports = mongoose.model('Customer', customerSchema);
