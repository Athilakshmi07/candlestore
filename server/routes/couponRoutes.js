const router = require('express').Router();
const Coupon = require('../models/Coupon');
const ActivityLog = require('../models/ActivityLog');

// GET all coupons (admin)
router.get('/', async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });
    res.json(coupons);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create coupon
router.post('/', async (req, res) => {
  try {
    const newCoupon = new Coupon(req.body);
    const saved = await newCoupon.save();

    if (req.body.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail,
        action: 'coupon_created',
        details: `Created coupon: ${saved.code} (${saved.type} ${saved.value}${saved.type === 'percentage' ? '%' : '$'})`,
        targetType: 'coupon',
        targetId: saved._id.toString(),
      });
    }

    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }
    res.status(400).json({ message: err.message });
  }
});

// PUT toggle coupon active status
router.put('/:id', async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    if (req.body.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail,
        action: 'coupon_toggled',
        details: `${coupon.isActive ? 'Activated' : 'Deactivated'} coupon: ${coupon.code}`,
        targetType: 'coupon',
        targetId: coupon._id.toString(),
      });
    }

    res.json(coupon);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE coupon
router.delete('/:id', async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    if (req.query.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.query.adminEmail,
        action: 'coupon_deleted',
        details: `Deleted coupon: ${coupon.code}`,
        targetType: 'coupon',
        targetId: req.params.id,
      });
    }

    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST validate coupon code (used at checkout)
router.post('/validate', async (req, res) => {
  try {
    const { code, totalPrice } = req.body;

    const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (!coupon) {
      return res.status(404).json({ valid: false, message: 'Invalid coupon code' });
    }

    if (!coupon.isActive) {
      return res.status(400).json({ valid: false, message: 'This coupon is no longer active' });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ valid: false, message: 'This coupon has expired' });
    }

    if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ valid: false, message: 'Coupon usage limit reached' });
    }

    if (totalPrice < coupon.minPurchase) {
      return res.status(400).json({
        valid: false,
        message: `Minimum purchase of $${coupon.minPurchase.toFixed(2)} required`,
      });
    }

    // Calculate discount
    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = (totalPrice * coupon.value) / 100;
    } else {
      discount = coupon.value;
    }
    discount = Math.min(discount, totalPrice); // Can't discount more than total

    res.json({
      valid: true,
      couponId: coupon._id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount: parseFloat(discount.toFixed(2)),
      finalPrice: parseFloat((totalPrice - discount).toFixed(2)),
    });
  } catch (err) {
    res.status(500).json({ valid: false, message: err.message });
  }
});

module.exports = router;
