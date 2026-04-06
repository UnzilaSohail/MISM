import { Router } from 'express';
import { authRequired, requireAdmin } from '../middleware/auth.js';
import { getAppSettings } from '../models/Settings.js';

const router = Router();

router.get('/', authRequired, async (req, res) => {
  try {
    const s = await getAppSettings();
    res.json({
      taxPercent: s.taxPercent,
      lowStockDefaultThreshold: s.lowStockDefaultThreshold,
      expiryAlertDays: s.expiryAlertDays,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.patch('/', authRequired, requireAdmin, async (req, res) => {
  try {
    const s = await getAppSettings();
    const { taxPercent, lowStockDefaultThreshold, expiryAlertDays } = req.body;
    if (taxPercent !== undefined) s.taxPercent = Math.max(0, Number(taxPercent));
    if (lowStockDefaultThreshold !== undefined)
      s.lowStockDefaultThreshold = Math.max(0, Number(lowStockDefaultThreshold));
    if (expiryAlertDays !== undefined) s.expiryAlertDays = Math.max(1, Number(expiryAlertDays));
    await s.save();
    res.json({
      taxPercent: s.taxPercent,
      lowStockDefaultThreshold: s.lowStockDefaultThreshold,
      expiryAlertDays: s.expiryAlertDays,
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
