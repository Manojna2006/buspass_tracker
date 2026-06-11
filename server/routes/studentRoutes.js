const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All student routes require authentication
router.use(protect);

// Student profile operations
router.get('/student/profile', studentController.getProfile);
router.put('/student/profile', authorize('student'), upload.single('profilePhoto'), studentController.updateProfile);

// Route operations (also open to admins)
router.get('/routes', studentController.getRoutes);

// Pass operations (Student only)
router.post('/pass/apply', authorize('student'), upload.single('studentIdProof'), studentController.applyPass);
router.get('/pass/history', authorize('student'), studentController.getPassHistory);
router.put('/pass/renew/:id', authorize('student'), upload.single('studentIdProof'), studentController.renewPass);

module.exports = router;
