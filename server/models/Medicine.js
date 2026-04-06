import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: '' },
    batchNumber: { type: String, default: '' },
    expiryDate: { type: Date, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 10, min: 0 },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  },
  { timestamps: true }
);

medicineSchema.index({ name: 1, batchNumber: 1 });
medicineSchema.index({ expiryDate: 1 });

export default mongoose.model('Medicine', medicineSchema);
