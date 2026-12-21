const multer = require('multer');
const { storage } = require('../config/cloudinary');

// Accepts up to 5 images per recipe, streamed directly to Cloudinary.
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB per image
});

module.exports = upload;
