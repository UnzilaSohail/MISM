import { Router } from 'express';
import Purchase from '../models/Purchase.js';
import Medicine from '../models/Medicine.js';
import Supplier from '../models/Supplier.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();
router.use(authRequired);

router.get('/', async (req, res) => {
  try {
    const { from, to, limit = 100 } = req.query;
    const filter = {};
    if (from || to) {
      filter.purchasedAt = {};
      if (from) filter.purchasedAt.$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        filter.purchasedAt.$lte = end;
      }
    }
    const list = await Purchase.find(filter)
      .sort({ purchasedAt: -1 })
      .limit(Math.min(Number(limit) || 100, 500))
      .populate('supplier', 'name contact')
      .populate('createdBy', 'username');
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const p = await Purchase.findById(req.params.id)
      .populate('supplier')
      .populate('createdBy', 'username fullName');
    if (!p) return res.status(404).json({ message: 'Purchase not found' });
    res.json(p);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

async function rollbackPurchaseStock(applied) {
  for (const { medicineId, qty } of applied) {
    await Medicine.updateOne({ _id: medicineId }, { $inc: { quantity: -qty } });
  }
}

router.post('/', async (req, res) => {
  const applied = [];
  let purchasePersisted = false;
  try {
    const { supplier, items, invoiceRef, purchasedAt } = req.body;
    if (!supplier) {
      return res.status(400).json({ message: 'Supplier required' });
    }
    const sup = await Supplier.findById(supplier);
    if (!sup) {
      return res.status(400).json({ message: 'Supplier not found' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one line item required' });
    }

    const lineItems = [];
    let totalAmount = 0;

    for (const line of items) {
      const medId = line.medicineId || line.medicine;
      const qty = Number(line.quantity);
      const unitCost = Number(line.unitCost);
      if (!medId || !qty || qty < 1 || unitCost < 0) {
        await rollbackPurchaseStock(applied);
        return res.status(400).json({ message: 'Invalid line item' });
      }

      const medicine = await Medicine.findById(medId);
      if (!medicine) {
        await rollbackPurchaseStock(applied);
        return res.status(400).json({ message: `Medicine not found: ${medId}` });
      }

      const lineTotal = Math.round(unitCost * qty * 100) / 100;
      totalAmount += lineTotal;

      const updated = await Medicine.findOneAndUpdate(
        { _id: medId },
        { $inc: { quantity: qty } },
        { new: true }
      );
      if (!updated) {
        await rollbackPurchaseStock(applied);
        return res.status(400).json({ message: `Could not update stock for ${medicine.name}` });
      }

      applied.push({ medicineId: medicine._id, qty });

      lineItems.push({
        medicine: medicine._id,
        medicineName: medicine.name,
        quantity: qty,
        unitCost,
        lineTotal,
      });
    }

    totalAmount = Math.round(totalAmount * 100) / 100;

    let purchaseDoc;
    try {
      purchaseDoc = await Purchase.create({
        supplier,
        items: lineItems,
        totalAmount,
        invoiceRef: invoiceRef || '',
        purchasedAt: purchasedAt ? new Date(purchasedAt) : new Date(),
        createdBy: req.userId,
      });
    } catch (createErr) {
      await rollbackPurchaseStock(applied);
      throw createErr;
    }
    purchasePersisted = true;

    const populated = await Purchase.findById(purchaseDoc._id)
      .populate('supplier')
      .populate('createdBy', 'username fullName');
    res.status(201).json(populated);
  } catch (e) {
    if (!purchasePersisted) await rollbackPurchaseStock(applied);
    res.status(500).json({ message: e.message });
  }
});

export default router;
