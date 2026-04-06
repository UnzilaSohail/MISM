import { Router } from 'express';
import User from '../models/User.js';
import { authRequired, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authRequired, requireAdmin);

router.get('/', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { username, password, role, fullName } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }
    const user = await User.create({
      username: username.trim(),
      password,
      role: role === 'admin' ? 'admin' : 'staff',
      fullName: fullName || '',
    });
    res.status(201).json(user);
  } catch (e) {
    if (e.code === 11000) return res.status(400).json({ message: 'Username already exists' });
    res.status(500).json({ message: e.message });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { password, role, fullName, isActive } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (fullName !== undefined) user.fullName = fullName;
    if (role !== undefined) user.role = role === 'admin' ? 'admin' : 'staff';
    if (isActive !== undefined) user.isActive = Boolean(isActive);
    if (password && password.length >= 6) user.password = password;
    await user.save();
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (req.params.id === req.userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
