const router = require('express').Router();
const cloudinary = require('cloudinary').v2;
const streamifier = require('streamifier');
const multer = require('multer');

// We use multer memory storage so we can stream the buffer directly to Cloudinary
const upload = multer({ storage: multer.memoryStorage() });

// Cloudinary config will automatically use process.env.CLOUDINARY_URL 
// if it exists, or we can set it explicitly.
// It's best to configure it here to ensure it picks up the env vars.
router.use((req, res, next) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  next();
});

router.post('/', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    // Wrap the cloudinary upload stream in a Promise
    const streamUpload = (req) => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { folder: 'candleglow_products' },
          (error, result) => {
            if (result) {
              resolve(result);
            } else {
              reject(error);
            }
          }
        );
        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });
    };

    const result = await streamUpload(req);

    res.json({
      message: 'Image uploaded successfully',
      url: result.secure_url,
    });
  } catch (err) {
    console.error('Cloudinary Upload Error:', err);
    res.status(500).json({ message: 'Error uploading image: ' + err.message });
  }
});

module.exports = router;
