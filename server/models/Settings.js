import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, required: true },
    taxPercent: { type: Number, default: 5 },
    lowStockDefaultThreshold: { type: Number, default: 10 },
    expiryAlertDays: { type: Number, default: 90 },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);

export default Settings;

export async function getAppSettings() {
  let doc = await Settings.findOne({ key: 'global' });
  if (!doc) {
    doc = await Settings.create({
      key: 'global',
      taxPercent: 5,
      lowStockDefaultThreshold: 10,
      expiryAlertDays: 90,
    });
  }
  return doc;
}
