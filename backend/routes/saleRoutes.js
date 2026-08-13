const express = require('express');
const mongoose = require('mongoose');
const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const UdharTransaction = require('../models/UdharTransaction');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/sales - list all sales for this shop (most recent first)
router.get('/', async (req, res) => {
  const sales = await Sale.find({ shop: req.shopId })
    .populate('customer', 'name phone')
    .sort({ createdAt: -1 });
  res.json(sales);
});

// GET /api/sales/customer/:customerId - sale history for one customer
router.get('/customer/:customerId', async (req, res) => {
  const sales = await Sale.find({ shop: req.shopId, customer: req.params.customerId }).sort({ createdAt: -1 });
  res.json(sales);
});

// POST /api/sales
// body: { customerId, items: [{ productId, quantity }], amountPaidNow }
// This is the core workflow step: "Add Sale -> Paid or Udhar -> Inventory Updated"
router.post('/', async (req, res) => {
  const { customerId, items, amountPaidNow } = req.body;

  if (!customerId || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'customerId and a non-empty items array are required' });
  }

  try {
    const customer = await Customer.findOne({ _id: customerId, shop: req.shopId });
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    // Validate stock and build sale line items
    const saleItems = [];
    let totalAmount = 0;

    for (const line of items) {
      const product = await Product.findOne({ _id: line.productId, shop: req.shopId });
      if (!product) {
        return res.status(404).json({ message: `Product ${line.productId} not found` });
      }
      const quantity = Number(line.quantity);
      if (!quantity || quantity <= 0) {
        return res.status(400).json({ message: `Invalid quantity for product ${product.name}` });
      }
      if (product.stockQuantity < quantity) {
        return res.status(400).json({ message: `Not enough stock for ${product.name}. Available: ${product.stockQuantity}` });
      }
      const lineTotal = product.sellingPrice * quantity;
      totalAmount += lineTotal;
      saleItems.push({
        product: product._id,
        name: product.name,
        quantity,
        unitPrice: product.sellingPrice,
        lineTotal,
      });
    }

    const paidNow = Math.min(Number(amountPaidNow) || 0, totalAmount);
    const udharAmount = totalAmount - paidNow;
    const paymentStatus = udharAmount === 0 ? 'paid' : paidNow === 0 ? 'udhar' : 'partial';

    // Create the sale record
    const sale = await Sale.create({
      shop: req.shopId,
      customer: customer._id,
      items: saleItems,
      totalAmount,
      amountPaidNow: paidNow,
      udharAmount,
      paymentStatus,
    });

    // Decrement inventory for each product sold
    for (const item of saleItems) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stockQuantity: -item.quantity } }
      );
    }

    // If any part of the sale is unpaid, add it to the customer's udhar balance
    if (udharAmount > 0) {
      customer.outstandingBalance += udharAmount;
      await customer.save();

      await UdharTransaction.create({
        shop: req.shopId,
        customer: customer._id,
        type: 'sale',
        amount: udharAmount,
        relatedSale: sale._id,
        balanceAfter: customer.outstandingBalance,
        note: `Udhar from sale #${sale._id.toString().slice(-6)}`,
      });
    }

    res.status(201).json({ sale, customerBalance: customer.outstandingBalance });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record sale', error: err.message });
  }
});

module.exports = router;
