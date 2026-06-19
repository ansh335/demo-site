require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const productRoutes = require('./routes/products');
const categoryRoutes = require('./routes/categories');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/inventorydb';

// Middleware
app.use(cors());
app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const Product = require('./models/Product');
    const totalProducts = await Product.countDocuments();
    const lowStock = await Product.countDocuments({ quantity: { $lte: 10 } });
    const outOfStock = await Product.countDocuments({ quantity: 0 });

    const valueAgg = await Product.aggregate([
      { $group: { _id: null, totalValue: { $sum: { $multiply: ['$price', '$quantity'] } } } }
    ]);
    const totalValue = valueAgg[0]?.totalValue || 0;

    const categoryAgg = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ totalProducts, lowStock, outOfStock, totalValue, categoryBreakdown: categoryAgg });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/dashboard.html')));
app.get('/products', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/products.html')));
app.get('/add-product', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/add-product.html')));
app.get('/categories', (req, res) => res.sendFile(path.join(__dirname, '../frontend/pages/categories.html')));

// MongoDB connection
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.log('⚠️  Starting server without DB (demo mode)...');
    app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
  });
