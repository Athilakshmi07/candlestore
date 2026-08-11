const router = require('express').Router();
const User = require('../models/User');

// GET all users (admin)
router.get('/', async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET check user role by email
router.get('/:email', async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) {
      return res.json({ role: 'user', exists: false });
    }
    res.json({ role: user.role, exists: true, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT upsert user on login (create if not exists, update if exists)
router.put('/', async (req, res) => {
  try {
    const { email, displayName, photoURL } = req.body;
    const user = await User.findOneAndUpdate(
      { email },
      { email, displayName, photoURL },
      { new: true, upsert: true, runValidators: true }
    );
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT make user admin
router.put('/admin', async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
