const mongoose = require('mongoose');

// One row per event that changes a customer's outstanding balance:
// type 'sale'    -> balance increased because of an unpaid/partially-paid sale
// type 'payment' -> balance decreased because customer paid off some udhar
const udharTransactionSchema = new mongoose.Schema(
  {
    shop: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    type: { type: String, enum: ['sale', 'payment'], required: true },
    amount: { type: Number, required: true }, // positive number
    relatedSale: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale' },
    relatedPayment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment' },
    balanceAfter: { type: Number, required: true }, // customer's outstandingBalance after this event
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('UdharTransaction', udharTransactionSchema);
