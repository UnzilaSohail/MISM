import { Router } from 'express';
import Medicine from '../models/Medicine.js';
import { authRequired } from '../middleware/auth.js';
import { getAppSettings } from '../models/Settings.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res) => {
  try {
    const { search, category, lowStock, expiring } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { batchNumber: new RegExp(search, 'i') },
      ];
    }
    if (category) filter.category = category;

    let q = Medicine.find(filter).populate('supplier', 'name contact').sort({ name: 1 });

    const list = await q.lean();
    const settings = await getAppSettings();
    const alertDays = settings.expiryAlertDays || 90;
    const now = new Date();
    const alertDate = new Date(now);
    alertDate.setDate(alertDate.getDate() + alertDays);

    let result = list;
    if (lowStock === 'true') {
      result = result.filter((m) => m.quantity <= (m.lowStockThreshold ?? settings.lowStockDefaultThreshold));
    }
    if (expiring === 'true') {
      result = result.filter((m) => {
        const exp = new Date(m.expiryDate);
        return exp <= alertDate && exp >= now;
      });
    }
    res.json(result);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const m = await Medicine.findById(req.params.id).populate('supplier');
    if (!m) return res.status(404).json({ message: 'Medicine not found' });
    res.json(m);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const body = req.body;
    const medicine = await Medicine.create({
      name: body.name,
      category: body.category || '',
      batchNumber: body.batchNumber || '',
      expiryDate: body.expiryDate,
      price: Number(body.price),
      quantity: Number(body.quantity) || 0,
      lowStockThreshold: body.lowStockThreshold != null ? Number(body.lowStockThreshold) : undefined,
      supplier: body.supplier || undefined,
    });
    const populated = await Medicine.findById(medicine._id).populate('supplier');
    res.status(201).json(populated);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const body = req.body;
    const updates = {};
    ['name', 'category', 'batchNumber', 'expiryDate', 'supplier'].forEach((k) => {
      if (body[k] !== undefined) updates[k] = body[k];
    });
    if (body.price !== undefined) updates.price = Number(body.price);
    if (body.quantity !== undefined) updates.quantity = Number(body.quantity);
    if (body.lowStockThreshold !== undefined) updates.lowStockThreshold = Number(body.lowStockThreshold);

    const medicine = await Medicine.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('supplier');
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const m = await Medicine.findByIdAndDelete(req.params.id);
    if (!m) return res.status(404).json({ message: 'Medicine not found' });
    res.json({ message: 'Deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
