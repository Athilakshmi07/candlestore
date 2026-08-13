const router = require('express').Router();
const Review = require('../models/Review');

const Product = require('../models/Product');

// GET all reviews (optional filter by productId)
router.get('/', async (req, res) => {
  try {
    const query = req.query.productId ? { productId: req.query.productId } : {};
    const reviews = await Review.find(query).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create a new review
router.post('/', async (req, res) => {
  try {
    const newReview = new Review(req.body);
    const savedReview = await newReview.save();

    // Update Product rating if productId is provided
    if (req.body.productId) {
      const productReviews = await Review.find({ productId: req.body.productId });
      const avg = productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
      
      await Product.findByIdAndUpdate(req.body.productId, {
        averageRating: parseFloat(avg.toFixed(1)),
        reviewCount: productReviews.length
      });
    }

    res.status(201).json(savedReview);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
