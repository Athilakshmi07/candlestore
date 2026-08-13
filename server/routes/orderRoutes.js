const router = require('express').Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');

const { sendOrderReceipt, sendOrderStatusUpdate } = require('../utils/emailService');

// GET all orders (admin)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET orders by user email
router.get('/user/:email', async (req, res) => {
  try {
    const orders = await Order.find({ userEmail: req.params.email }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create a new order (with stock decrement + coupon)
router.post('/', async (req, res) => {
  try {
    const { couponId, ...orderData } = req.body;

    // Decrement stock for each product
    for (const item of orderData.products) {
      if (item.productId) {
        const product = await Product.findById(item.productId);
        if (product) {
          const newStock = Math.max(0, product.stock - item.quantity);
          product.stock = newStock;
          if (newStock === 0) {
            product.status = 'out-of-stock';
          }
          await product.save();
        }
      }
    }

    // If coupon was used, increment its usage count
    if (couponId) {
      await Coupon.findByIdAndUpdate(couponId, { $inc: { usedCount: 1 } });
    }

    const newOrder = new Order(orderData);
    const savedOrder = await newOrder.save();

    // Award Wick Points (10 points per $1 spent)
    if (orderData.userEmail) {
      const pointsEarned = Math.floor(savedOrder.totalPrice * 10);
      const pointsRedeemed = orderData.pointsRedeemed || 0;
      
      const updateData = { $inc: { wickPoints: pointsEarned - pointsRedeemed } };
      if (orderData.isSubscription) {
        updateData.$set = {
          'subscription.isActive': true,
          'subscription.startDate': new Date(),
        };
      }

      await User.findOneAndUpdate(
        { email: orderData.userEmail },
        updateData
      );
    }

    // Send email asynchronously (don't block response)
    if (savedOrder.userEmail) {
      sendOrderReceipt(savedOrder.userEmail, savedOrder).catch(e => console.error('Email error:', e));
    }

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update order status (admin)
router.put('/:id', async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { new: true, runValidators: true }
    );
    if (!updatedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Send email asynchronously
    if (updatedOrder.userEmail) {
      sendOrderStatusUpdate(updatedOrder.userEmail, updatedOrder).catch(e => console.error('Email error:', e));
    }

    // Log activity
    if (req.body.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail,
        action: 'order_status_changed',
        details: `Order #${updatedOrder._id.toString().slice(-8).toUpperCase()} → ${req.body.status}`,
        targetType: 'order',
        targetId: updatedOrder._id.toString(),
      });
    }

    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE an order
router.delete('/:id', async (req, res) => {
  try {
    const deletedOrder = await Order.findByIdAndDelete(req.params.id);
    if (!deletedOrder) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json({ message: 'Order deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
