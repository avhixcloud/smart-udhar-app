const express = require('express');
const Customer = require('../models/Customer');
const Payment = require('../models/Payment');
const UdharTransaction = require('../models/UdharTransaction');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/payments - all payments received, most recent first
router.get('/', async (req, res) => {
  const payments = await Payment.find({ shop: req.shopId }).populate('customer', 'name phone').sort({ createdAt: -1 });
  res.json(payments);
});

// POST /api/payments
// body: { customerId, amount, method, note }
// Records a payment against a customer's udhar and reduces their balance.
router.post('/', async (req, res) => {
  try {
    const { customerId, amount, method, note } = req.body;
    const paidAmount = Number(amount);

    if (!customerId || !paidAmount || paidAmount <= 0) {
      return res.status(400).json({ message: 'customerId and a positive amount are required' });
    }

    const customer = await Customer.findOne({ _id: customerId, shop: req.shopId });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    if (paidAmount > customer.outstandingBalance) {
      return res.status(400).json({
        message: `Payment (${paidAmount}) exceeds outstanding balance (${customer.outstandingBalance})`,
      });
    }

    const payment = await Payment.create({
      shop: req.shopId,
      customer: customer._id,
      amount: paidAmount,
      method: method || 'cash',
      note,
    });

    customer.outstandingBalance -= paidAmount;
    await customer.save();

    await UdharTransaction.create({
      shop: req.shopId,
      customer: customer._id,
      type: 'payment',
      amount: paidAmount,
      relatedPayment: payment._id,
      balanceAfter: customer.outstandingBalance,
      note: note || 'Udhar payment received',
    });

    res.status(201).json({ payment, customerBalance: customer.outstandingBalance });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record payment', error: err.message });
  }
});

module.exports = router;
