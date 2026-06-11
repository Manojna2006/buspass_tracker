const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All admin routes require authentication and the 'admin' role
router.use(protect);
router.use(authorize('admin'));

// Dashboard stats
router.get('/dashboard', adminController.getDashboardStats);

// Applications management
router.get('/applications', adminController.getApplications);
router.put('/applications/:id/approve', adminController.approveApplication);
router.put('/applications/:id/reject', adminController.rejectApplication);

// Routes management
router.post('/routes', adminController.addRoute);
router.put('/routes/:id', adminController.updateRoute);
router.delete('/routes/:id', adminController.deleteRoute);

// Students management
router.get('/students', adminController.getStudents);

module.exports = router;
