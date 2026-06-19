const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  sku: {
    type: String,
    unique: true,
    trim: true,
    default: function () {
      return 'SKU-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    }
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  description: {
    type: String,
    trim: true
  },
  supplier: {
    type: String,
    trim: true
  },
  reorderLevel: {
    type: Number,
    default: 10
  }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
