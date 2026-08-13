const express = require('express');
const Customer = require('../models/Customer');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/customers  - list all customers for this shop
router.get('/', async (req, res) => {
  const customers = await Customer.find({ shop: req.shopId }).sort({ createdAt: -1 });
  res.json(customers);
});

// GET /api/customers/:id
router.get('/:id', async (req, res) => {
  const customer = await Customer.findOne({ _id: req.params.id, shop: req.shopId });
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json(customer);
});

// POST /api/customers
router.post('/', async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    if (!name || !phone) return res.status(400).json({ message: 'name and phone are required' });
    const customer = await Customer.create({ shop: req.shopId, name, phone, address });
    res.status(201).json(customer);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create customer', error: err.message });
  }
});

// PUT /api/customers/:id
router.put('/:id', async (req, res) => {
  const { name, phone, address } = req.body;
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, shop: req.shopId },
    { name, phone, address },
    { new: true }
  );
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json(customer);
});

// DELETE /api/customers/:id
router.delete('/:id', async (req, res) => {
  const customer = await Customer.findOneAndDelete({ _id: req.params.id, shop: req.shopId });
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json({ message: 'Customer deleted' });
});

module.exports = router;
