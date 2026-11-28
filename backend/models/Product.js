import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  author:      { type: String, default: '' },
  price:       { type: Number, required: true, min: 0 },
  description: { type: String, default: '' },
  imageUrl:    { type: String, default: '' },
  category:    { type: String, default: 'general' },
  stock:       { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Product', productSchema);