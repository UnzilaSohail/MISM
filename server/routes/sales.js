import { Router } from 'express';
import Sale from '../models/Sale.js';
import Medicine from '../models/Medicine.js';
import { authRequired } from '../middleware/auth.js';
import { getAppSettings } from '../models/Settings.js';

const router = Router();
router.use(authRequired);

function generateInvoiceNumber() {
  const y = new Date().getFullYear();
  const r = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `MSMS-${y}-${Date.now().toString(36).toUpperCase()}-${r}`;
}

router.get('/', async (req, res) => {
  try {
    const { from, to, limit = 100 } = req.query;
    const filter = {};
    if (from || to) {
      filter.soldAt = {};
      if (from) filter.soldAt.$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        filter.soldAt.$lte = end;
      }
    }
    const sales = await Sale.find(filter)
      .sort({ soldAt: -1 })
      .limit(Math.min(Number(limit) || 100, 500))
      .populate('customer', 'name phone')
      .populate('createdBy', 'username');
    res.json(sales);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('customer')
      .populate('createdBy', 'username fullName');
    if (!sale) return res.status(404).json({ message: 'Sale not found' });
    res.json(sale);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

async function rollbackSaleStock(applied) {
  for (const { medicineId, qty } of applied) {
    await Medicine.updateOne({ _id: medicineId }, { $inc: { quantity: qty } });
  }
}

router.post('/', async (req, res) => {
  const applied = [];
  let salePersisted = false;
  try {
    const settings = await getAppSettings();
    const {
      customer,
      customerName,
      items,
      taxPercent: bodyTax,
      discountPercent = 0,
    } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'At least one line item required' });
    }

    const taxPercent =
      bodyTax != null ? Number(bodyTax) : Number(settings.taxPercent) || 0;
    const discPct = Math.min(100, Math.max(0, Number(discountPercent) || 0));

    const lineItems = [];
    let subtotal = 0;

    for (const line of items) {
      const medId = line.medicineId || line.medicine;
      const qty = Number(line.quantity);
      if (!medId || !qty || qty < 1) {
        await rollbackSaleStock(applied);
        return res.status(400).json({ message: 'Invalid line item' });
      }

      const medicine = await Medicine.findById(medId);
      if (!medicine) {
        await rollbackSaleStock(applied);
        return res.status(400).json({ message: `Medicine not found: ${medId}` });
      }

      const exp = new Date(medicine.expiryDate);
      if (exp < new Date()) {
        await rollbackSaleStock(applied);
        return res.status(400).json({ message: `Medicine expired: ${medicine.name}` });
      }

      const unitPrice = line.unitPrice != null ? Number(line.unitPrice) : medicine.price;
      const lineTotal = Math.round(unitPrice * qty * 100) / 100;
      subtotal += lineTotal;

      const updated = await Medicine.findOneAndUpdate(
        { _id: medId, quantity: { $gte: qty } },
        { $inc: { quantity: -qty } },
        { new: true }
      );
      if (!updated) {
        await rollbackSaleStock(applied);
        return res.status(400).json({
          message: `Insufficient stock for ${medicine.name}. Available: ${medicine.quantity}`,
        });
      }

      applied.push({ medicineId: medicine._id, qty });

      lineItems.push({
        medicine: medicine._id,
        medicineName: medicine.name,
        batchNumber: medicine.batchNumber || '',
        quantity: qty,
        unitPrice,
        lineTotal,
      });
    }

    subtotal = Math.round(subtotal * 100) / 100;
    const discountAmount = Math.round((subtotal * discPct) / 100 * 100) / 100;
    const afterDiscount = Math.round((subtotal - discountAmount) * 100) / 100;
    const taxAmount = Math.round((afterDiscount * taxPercent) / 100 * 100) / 100;
    const totalAmount = Math.round((afterDiscount + taxAmount) * 100) / 100;

    let invoiceNumber = generateInvoiceNumber();
    for (let attempts = 0; attempts < 5; attempts++) {
      const exists = await Sale.findOne({ invoiceNumber });
      if (!exists) break;
      invoiceNumber = generateInvoiceNumber();
    }

    let saleDoc;
    try {
      saleDoc = await Sale.create({
        invoiceNumber,
        customer: customer || undefined,
        customerName: customerName?.trim() || 'Walk-in',
        items: lineItems,
        subtotal,
        taxPercent,
        taxAmount,
        discountPercent: discPct,
        discountAmount,
        totalAmount,
        soldAt: req.body.soldAt ? new Date(req.body.soldAt) : new Date(),
        createdBy: req.userId,
      });
    } catch (createErr) {
      await rollbackSaleStock(applied);
      throw createErr;
    }
    salePersisted = true;

    const populated = await Sale.findById(saleDoc._id)
      .populate('customer')
      .populate('createdBy', 'username fullName');
    res.status(201).json(populated);
  } catch (e) {
    if (!salePersisted) await rollbackSaleStock(applied);
    res.status(500).json({ message: e.message });
  }
});

export default router;
