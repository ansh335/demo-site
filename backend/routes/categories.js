const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET all distinct categories with product count
router.get('/', async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, totalValue: { $sum: { $multiply: ['$price', '$quantity'] } } } },
      { $sort: { _id: 1 } }
    ]);
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
