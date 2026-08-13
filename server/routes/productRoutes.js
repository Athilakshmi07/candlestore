const router = require('express').Router();
const Product = require('../models/Product');
const ActivityLog = require('../models/ActivityLog');
const upload = require('../middleware/upload');
const XLSX = require('xlsx');

// Valid categories for validation
const VALID_CATEGORIES = ['soy', 'beeswax', 'pillar', 'votive', 'taper', 'scented', 'decorative'];

// GET all products (with filtering, sorting, and pagination)
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      category, 
      minPrice, 
      maxPrice, 
      sort,
      search,
      mood,
      scentTop,
      scentMid,
      scentBase,
      burnTimeMin,
      burnTimeMax
    } = req.query;

    const query = {};

    // Search
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Filtering
    if (category) {
      const categories = category.split(',').map(c => c.trim().toLowerCase());
      query.category = { $in: categories };
    }
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (mood) query.mood = { $regex: mood, $options: 'i' };
    if (scentTop) query['scentProfile.top'] = { $regex: scentTop, $options: 'i' };
    if (scentMid) query['scentProfile.mid'] = { $regex: scentMid, $options: 'i' };
    if (scentBase) query['scentProfile.base'] = { $regex: scentBase, $options: 'i' };
    if (burnTimeMin || burnTimeMax) {
      query.burnTime = {};
      if (burnTimeMin) query.burnTime.$gte = Number(burnTimeMin);
      if (burnTimeMax) query.burnTime.$lte = Number(burnTimeMax);
    }

    // Sorting
    let sortObj = { createdAt: -1 }; // default
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'rating_desc') sortObj = { averageRating: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const products = await Product.find(query)
      .sort(sortObj)
      .skip(skip)
      .limit(Number(limit));

    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      totalProducts: total
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single product by ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create a new product (admin)
router.post('/', async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();

    // Log activity
    if (req.body.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail,
        action: 'product_created',
        details: `Created product: ${savedProduct.name}`,
        targetType: 'product',
        targetId: savedProduct._id.toString(),
      });
    }

    res.status(201).json(savedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update a product (admin)
router.put('/:id', async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updatedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Log activity
    if (req.body.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail,
        action: 'product_updated',
        details: `Updated product: ${updatedProduct.name}`,
        targetType: 'product',
        targetId: updatedProduct._id.toString(),
      });
    }

    res.json(updatedProduct);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a product (admin)
router.delete('/:id', async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Log activity
    if (req.query.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.query.adminEmail,
        action: 'product_deleted',
        details: `Deleted product: ${deletedProduct.name}`,
        targetType: 'product',
        targetId: req.params.id,
      });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH adjust stock for a product
router.patch('/:id/stock', async (req, res) => {
  try {
    const { adjustment, adminEmail } = req.body; // adjustment can be positive or negative
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const newStock = Math.max(0, product.stock + adjustment);
    product.stock = newStock;

    // Auto-set status based on stock
    if (newStock === 0) {
      product.status = 'out-of-stock';
    } else if (product.status === 'out-of-stock' && newStock > 0) {
      product.status = 'available';
      // Notify waitlist users
      if (product.waitlistEmails && product.waitlistEmails.length > 0) {
        console.log(`[EMAIL SIMULATION] Sending "Back in Stock" email to: ${product.waitlistEmails.join(', ')} for product "${product.name}"`);
        product.waitlistEmails = []; // clear waitlist
      }
    }

    await product.save();

    if (adminEmail) {
      await ActivityLog.create({
        adminEmail,
        action: 'stock_adjusted',
        details: `Stock for "${product.name}": ${adjustment > 0 ? '+' : ''}${adjustment} → ${newStock}`,
        targetType: 'product',
        targetId: product._id.toString(),
      });
    }

    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// POST bulk upload products from Excel/CSV
router.post('/bulk-upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    if (rows.length === 0) {
      return res.status(400).json({ message: 'File is empty or has no valid data rows' });
    }

    const results = { imported: 0, skipped: 0, errors: [] };

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNum = i + 2; // +2 because row 1 is header, 0-indexed

      // Validate required fields
      if (!row.name || !row.description || !row.price || !row.image || !row.category) {
        results.skipped++;
        results.errors.push({ row: rowNum, reason: 'Missing required fields (name, description, price, image, category)' });
        continue;
      }

      // Validate category
      const category = String(row.category).toLowerCase().trim();
      if (!VALID_CATEGORIES.includes(category)) {
        results.skipped++;
        results.errors.push({ row: rowNum, reason: `Invalid category: "${row.category}". Must be one of: ${VALID_CATEGORIES.join(', ')}` });
        continue;
      }

      // Validate price
      const price = parseFloat(row.price);
      if (isNaN(price) || price < 0) {
        results.skipped++;
        results.errors.push({ row: rowNum, reason: `Invalid price: "${row.price}"` });
        continue;
      }

      try {
        await Product.create({
          name: String(row.name).trim(),
          description: String(row.description).trim(),
          price,
          image: String(row.image).trim(),
          category,
          status: row.status === 'out-of-stock' ? 'out-of-stock' : 'available',
          stock: parseInt(row.stock) || 99,
        });
        results.imported++;
      } catch (err) {
        results.skipped++;
        results.errors.push({ row: rowNum, reason: err.message });
      }
    }

    // Log activity
    if (req.body.adminEmail || req.query.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.body.adminEmail || req.query.adminEmail || 'admin',
        action: 'bulk_upload',
        details: `Bulk uploaded: ${results.imported} imported, ${results.skipped} skipped from "${req.file.originalname}"`,
        targetType: 'product',
      });
    }

    res.json({
      message: `Upload complete: ${results.imported} imported, ${results.skipped} skipped`,
      ...results,
      totalRows: rows.length,
    });
  } catch (err) {
    res.status(500).json({ message: `File processing error: ${err.message}` });
  }
});

// GET export products as Excel
router.get('/export/excel', async (req, res) => {
  try {
    const products = await Product.find().lean();

    const data = products.map((p) => ({
      name: p.name,
      description: p.description,
      price: p.price,
      image: p.image,
      category: p.category,
      status: p.status,
      stock: p.stock,
      created: p.createdAt ? new Date(p.createdAt).toISOString().split('T')[0] : '',
    }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Set column widths
    worksheet['!cols'] = [
      { wch: 25 }, // name
      { wch: 50 }, // description
      { wch: 10 }, // price
      { wch: 50 }, // image
      { wch: 12 }, // category
      { wch: 12 }, // status
      { wch: 8 },  // stock
      { wch: 12 }, // created
    ];

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // Log activity
    if (req.query.adminEmail) {
      await ActivityLog.create({
        adminEmail: req.query.adminEmail,
        action: 'product_exported',
        details: `Exported ${products.length} products to Excel`,
        targetType: 'product',
      });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=candleglow_products_${Date.now()}.xlsx`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add email to waitlist
router.post('/:id/notify', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (!product.waitlistEmails.includes(email.toLowerCase())) {
      product.waitlistEmails.push(email.toLowerCase());
      await product.save();
    }
    
    res.json({ message: 'Added to waitlist successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
