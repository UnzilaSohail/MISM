import { Router } from 'express';
import Sale from '../models/Sale.js';
import Medicine from '../models/Medicine.js';
import { authRequired } from '../middleware/auth.js';
import { getAppSettings } from '../models/Settings.js';

const router = Router();
router.use(authRequired);

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function endOfDay(d) {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
}

router.get('/sales/daily', async (req, res) => {
  try {
    const day = req.query.date ? new Date(req.query.date) : new Date();
    const from = startOfDay(day);
    const to = endOfDay(day);

    const sales = await Sale.find({ soldAt: { $gte: from, $lte: to } }).sort({ soldAt: -1 });
    const totalRevenue = sales.reduce((s, x) => s + x.totalAmount, 0);
    const totalItems = sales.reduce((s, x) => s + x.items.reduce((a, i) => a + i.quantity, 0), 0);

    res.json({
      date: from.toISOString().slice(0, 10),
      saleCount: sales.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalUnitsSold: totalItems,
      sales,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/sales/monthly', async (req, res) => {
  try {
    const now = new Date();
    const year = req.query.year != null ? Number(req.query.year) : now.getFullYear();
    const month = req.query.month != null ? Number(req.query.month) - 1 : now.getMonth();

    const from = new Date(year, month, 1);
    const to = new Date(year, month + 1, 0, 23, 59, 59, 999);

    const sales = await Sale.find({ soldAt: { $gte: from, $lte: to } }).sort({ soldAt: -1 });
    const totalRevenue = sales.reduce((s, x) => s + x.totalAmount, 0);

    const byDay = {};
    for (const s of sales) {
      const key = new Date(s.soldAt).toISOString().slice(0, 10);
      if (!byDay[key]) byDay[key] = { count: 0, revenue: 0 };
      byDay[key].count += 1;
      byDay[key].revenue += s.totalAmount;
    }

    res.json({
      year,
      month: month + 1,
      saleCount: sales.length,
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      byDay,
      sales,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/stock', async (req, res) => {
  try {
    const medicines = await Medicine.find().populate('supplier', 'name').sort({ name: 1 });
    const settings = await getAppSettings();
    const thresholdDefault = settings.lowStockDefaultThreshold || 10;

    const summary = {
      totalSKUs: medicines.length,
      totalUnits: medicines.reduce((s, m) => s + m.quantity, 0),
      lowStockCount: 0,
      expiredCount: 0,
    };

    const now = new Date();
    for (const m of medicines) {
      const t = m.lowStockThreshold ?? thresholdDefault;
      if (m.quantity <= t) summary.lowStockCount += 1;
      if (new Date(m.expiryDate) < now) summary.expiredCount += 1;
    }

    res.json({ summary, medicines });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/expiry', async (req, res) => {
  try {
    const settings = await getAppSettings();
    const alertDays = settings.expiryAlertDays || 90;
    const now = new Date();
    const until = new Date(now);
    until.setDate(until.getDate() + alertDays);

    const expired = await Medicine.find({ expiryDate: { $lt: now } }).sort({ expiryDate: 1 });
    const expiringSoon = await Medicine.find({
      expiryDate: { $gte: now, $lte: until },
    }).sort({ expiryDate: 1 });

    res.json({
      alertDays,
      expired,
      expiringSoon,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.get('/dashboard', async (req, res) => {
  try {
    const settings = await getAppSettings();
    const now = new Date();
    const from = startOfDay(now);
    const to = endOfDay(now);

    const todaySales = await Sale.find({ soldAt: { $gte: from, $lte: to } });
    const todayRevenue = todaySales.reduce((s, x) => s + x.totalAmount, 0);

    const medicines = await Medicine.find();
    const thresholdDefault = settings.lowStockDefaultThreshold || 10;
    const alertDays = settings.expiryAlertDays || 90;
    const until = new Date(now);
    until.setDate(until.getDate() + alertDays);

    const lowStock = medicines.filter((m) => m.quantity <= (m.lowStockThreshold ?? thresholdDefault));
    const expired = medicines.filter((m) => new Date(m.expiryDate) < now);
    const expiringSoon = medicines.filter((m) => {
      const exp = new Date(m.expiryDate);
      return exp >= now && exp <= until;
    });

    res.json({
      today: {
        saleCount: todaySales.length,
        revenue: Math.round(todayRevenue * 100) / 100,
      },
      alerts: {
        lowStock: lowStock.slice(0, 20),
        expired: expired.slice(0, 20),
        expiringSoon: expiringSoon.slice(0, 20),
      },
      settings: {
        taxPercent: settings.taxPercent,
        lowStockDefaultThreshold: settings.lowStockDefaultThreshold,
        expiryAlertDays: settings.expiryAlertDays,
      },
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
