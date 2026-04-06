import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Supplier from './models/Supplier.js';
import Customer from './models/Customer.js';
import Medicine from './models/Medicine.js';
import { getAppSettings } from './models/Settings.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/msms';

async function run() {
  await mongoose.connect(uri);
  console.log('Connected. Seeding...');

  await getAppSettings();

  const userCount = await User.countDocuments();
  if (userCount === 0) {
    await User.create({
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      fullName: 'System Administrator',
    });
    await User.create({
      username: 'staff',
      password: 'staff123',
      role: 'staff',
      fullName: 'Pharmacy Staff',
    });
    console.log('Users: admin/admin123, staff/staff123');
  }

  let supplier = await Supplier.findOne({ name: 'MediCare Distributors' });
  if (!supplier) {
    supplier = await Supplier.create({
      name: 'MediCare Distributors',
      contact: '+1-555-0100',
      address: '100 Wholesale Ave',
    });
  }

  const medCount = await Medicine.countDocuments();
  if (medCount === 0) {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const soon = new Date();
    soon.setMonth(soon.getMonth() + 2);

    await Medicine.insertMany([
      {
        name: 'Paracetamol 500mg',
        category: 'Analgesic',
        batchNumber: 'B2026-001',
        expiryDate: nextYear,
        price: 2.5,
        quantity: 500,
        lowStockThreshold: 50,
        supplier: supplier._id,
      },
      {
        name: 'Amoxicillin 250mg',
        category: 'Antibiotic',
        batchNumber: 'B2026-014',
        expiryDate: soon,
        price: 12.0,
        quantity: 8,
        lowStockThreshold: 15,
        supplier: supplier._id,
      },
      {
        name: 'Vitamin D3',
        category: 'Supplement',
        batchNumber: 'B2025-099',
        expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        price: 8.75,
        quantity: 120,
        supplier: supplier._id,
      },
    ]);
    console.log('Sample medicines created.');
  }

  const custCount = await Customer.countDocuments();
  if (custCount === 0) {
    await Customer.create({
      name: 'John Doe',
      phone: '+1-555-0200',
      email: 'john@example.com',
      address: '12 Oak St',
    });
    console.log('Sample customer created.');
  }

  console.log('Seed complete.');
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
