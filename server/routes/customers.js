import { Router } from 'express';
import Customer from '../models/Customer.js';
import Sale from '../models/Sale.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = search
      ? {
          $or: [
            { name: new RegExp(search, 'i') },
            { phone: new RegExp(search, 'i') },
            { email: new RegExp(search, 'i') },
          ],
        }
      : {};
    const list = await Customer.find(filter).sort({ name: 1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id/history', async (req, res) => {
  try {
    const sales = await Sale.find({ customer: req.params.id })
      .sort({ soldAt: -1 })
      .limit(200)
      .select('invoiceNumber customerName items totalAmount soldAt');
    res.json(sales);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const c = await Customer.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Customer not found' });
    res.json(c);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });
    const c = await Customer.create({
      name,
      phone: phone || '',
      email: email || '',
      address: address || '',
    });
    res.status(201).json(c);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (address !== undefined) updates.address = address;
    const c = await Customer.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    if (!c) return res.status(404).json({ message: 'Customer not found' });
    res.json(c);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const c = await Customer.findByIdAndDelete(req.params.id);
    if (!c) return res.status(404).json({ message: 'Customer not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
