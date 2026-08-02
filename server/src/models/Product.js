import mongoose from 'mongoose';

export const PRINT_TYPES = [
  'Screen Printing',
  'DTF Printing',
  'Sublimation',
  'Embroidery',
  'UV Printing',
];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 0 },
    sizes: { type: [String], default: [] },
    colors: { type: [String], default: [] },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    printTypes: {
      type: [String],
      enum: PRINT_TYPES,
      default: [],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });

export const Product = mongoose.model('Product', productSchema);
