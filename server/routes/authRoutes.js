const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const upload = require('../middleware/uploadMiddleware');

// Route for registration, supports profilePhoto file upload
router.post('/register', upload.single('profilePhoto'), authController.register);

// Route for login
router.post('/login', authController.login);

module.exports = router;
