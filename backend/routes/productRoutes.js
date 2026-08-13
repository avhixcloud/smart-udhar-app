const express = require('express');
const Product = require('../models/Product');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/products
router.get('/', async (req, res) => {
  const products = await Product.find({ shop: req.shopId }).sort({ name: 1 });
  res.json(products);
});

// GET /api/products/low-stock
router.get('/low-stock', async (req, res) => {
  const products = await Product.find({ shop: req.shopId });
  const lowStock = products.filter((p) => p.stockQuantity <= p.lowStockThreshold);
  res.json(lowStock);
});

// POST /api/products
router.post('/', async (req, res) => {
  try {
    const { name, category, unit, costPrice, sellingPrice, stockQuantity, lowStockThreshold } = req.body;
    if (!name || sellingPrice === undefined) {
      return res.status(400).json({ message: 'name and sellingPrice are required' });
    }
    const product = await Product.create({
      shop: req.shopId,
      name,
      category,
      unit,
      costPrice,
      sellingPrice,
      stockQuantity: stockQuantity || 0,
      lowStockThreshold,
    });
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create product', error: err.message });
  }
});

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  const updates = (({ name, category, unit, costPrice, sellingPrice, stockQuantity, lowStockThreshold }) => (
    { name, category, unit, costPrice, sellingPrice, stockQuantity, lowStockThreshold }
  ))(req.body);
  const product = await Product.findOneAndUpdate({ _id: req.params.id, shop: req.shopId }, updates, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, shop: req.shopId });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

module.exports = router;
