import { Router } from 'express';
import Supplier from '../models/Supplier.js';
import Purchase from '../models/Purchase.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res) => {
  try {
    const list = await Supplier.find().sort({ name: 1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id/transactions', async (req, res) => {
  try {
    const purchases = await Purchase.find({ supplier: req.params.id })
      .sort({ purchasedAt: -1 })
      .limit(200)
      .populate('createdBy', 'username fullName');
    res.json(purchases);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const s = await Supplier.findById(req.params.id);
    if (!s) return res.status(404).json({ message: 'Supplier not found' });
    res.json(s);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, contact, address } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const s = await Supplier.create({ name, contact: contact || '', address: address || '' });
    res.status(201).json(s);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { name, contact, address } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (contact !== undefined) updates.contact = contact;
    if (address !== undefined) updates.address = address;
    const s = await Supplier.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!s) return res.status(404).json({ message: 'Supplier not found' });
    res.json(s);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const s = await Supplier.findByIdAndDelete(req.params.id);
    if (!s) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
