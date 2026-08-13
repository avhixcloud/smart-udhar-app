const express = require('express');
const Customer = require('../models/Customer');
const UdharTransaction = require('../models/UdharTransaction');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/udhar/outstanding - all customers who currently owe money, highest first
router.get('/outstanding', async (req, res) => {
  const customers = await Customer.find({ shop: req.shopId, outstandingBalance: { $gt: 0 } })
    .sort({ outstandingBalance: -1 });
  const totalOutstanding = customers.reduce((sum, c) => sum + c.outstandingBalance, 0);
  res.json({ totalOutstanding, customers });
});

// GET /api/udhar/customer/:customerId - full udhar ledger (sales + payments) for one customer
router.get('/customer/:customerId', async (req, res) => {
  const transactions = await UdharTransaction.find({
    shop: req.shopId,
    customer: req.params.customerId,
  }).sort({ createdAt: 1 });
  res.json(transactions);
});

module.exports = router;
