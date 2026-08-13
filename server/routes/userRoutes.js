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
// PUT toggle wishlist item
router.put('/wishlist', async (req, res) => {
  try {
    const { email, productId } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      user.wishlist.splice(index, 1);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    res.json(user.wishlist);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update addresses
router.put('/addresses', async (req, res) => {
  try {
    const { email, addresses } = req.body;
    const user = await User.findOneAndUpdate(
      { email },
      { addresses },
      { new: true }
    );
    res.json(user.addresses);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT sync cart
router.put('/cart', async (req, res) => {
  try {
    const { email, cart } = req.body;
    const user = await User.findOneAndUpdate(
      { email },
      { savedCart: cart, cartUpdatedAt: new Date() },
      { new: true }
    );
    res.json({ message: 'Cart synced', cartUpdatedAt: user.cartUpdatedAt });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});
// POST create user manually
router.post('/', async (req, res) => {
  try {
    const { email, displayName, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    const user = new User({ email, displayName, role: role || 'user' });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update user by id
router.put('/:id', async (req, res) => {
  try {
    const { email, displayName, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { email, displayName, role },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE cancel subscription
router.delete('/subscription/:email', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { email: req.params.email },
      { $set: { 'subscription.isActive': false } },
      { new: true }
    );
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Subscription cancelled successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
