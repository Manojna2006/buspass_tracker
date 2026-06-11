const User = require('../models/User');
const Route = require('../models/Route');
const PassApplication = require('../models/PassApplication');

// Helper to generate a unique pass number
const generatePassNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  return `BP-${dateStr}-${rand}`;
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
exports.getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalRoutes = await Route.countDocuments();
    const pendingApps = await PassApplication.countDocuments({ status: 'pending' });
    
    // Approved passes which have not expired yet
    const approvedPasses = await PassApplication.countDocuments({
      status: 'approved',
      expiryDate: { $gt: new Date() }
    });

    // Let's get some analytics for our premium dashboard dashboard statistics cards
    // 1. Applications by status
    const rejectedApps = await PassApplication.countDocuments({ status: 'rejected' });
    
    // 2. Recent applications populate details
    const recentApplications = await PassApplication.find()
      .populate('studentId', 'fullName rollNumber profilePhoto')
      .populate('selectedRoute', 'routeNumber source destination')
      .sort({ applicationDate: -1 })
      .limit(5);

    // 3. Route distribution: how many passes per route
    const routeDistribution = await PassApplication.aggregate([
      { $match: { status: 'approved', expiryDate: { $gt: new Date() } } },
      { $group: { _id: '$selectedRoute', count: { $sum: 1 } } }
    ]);
    
    // Populate route names for the aggregation result
    const routeDistributionPopulated = [];
    for (const item of routeDistribution) {
      const routeInfo = await Route.findById(item._id).select('routeNumber source destination');
      if (routeInfo) {
        routeDistributionPopulated.push({
          routeNumber: routeInfo.routeNumber,
          label: `${routeInfo.source} ➔ ${routeInfo.destination}`,
          count: item.count
        });
      }
    }

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalRoutes,
        pendingApplications: pendingApps,
        approvedPasses,
        rejectedApplications: rejectedApps
      },
      recentApplications,
      routeDistribution: routeDistributionPopulated
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all pass applications with search and filter
// @route   GET /api/admin/applications
// @access  Private (Admin)
exports.getApplications = async (req, res) => {
  try {
    const { status, search } = req.query;
    
    let query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }

    let applications = await PassApplication.find(query)
      .populate('studentId')
      .populate('selectedRoute')
      .sort({ applicationDate: -1 });

    // Client-side/Mongoose search filter if search parameter is provided
    if (search) {
      const searchLower = search.toLowerCase();
      applications = applications.filter(app => {
        const student = app.studentId;
        const route = app.selectedRoute;
        
        const nameMatch = student && student.fullName && student.fullName.toLowerCase().includes(searchLower);
        const rollMatch = student && student.rollNumber && student.rollNumber.toLowerCase().includes(searchLower);
        const passNumMatch = app.passNumber && app.passNumber.toLowerCase().includes(searchLower);
        const routeMatch = route && (route.routeNumber.toLowerCase().includes(searchLower) || route.source.toLowerCase().includes(searchLower) || route.destination.toLowerCase().includes(searchLower));
        
        return nameMatch || rollMatch || passNumMatch || routeMatch;
      });
    }

    res.status(200).json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Approve a pass application
// @route   PUT /api/admin/applications/:id/approve
// @access  Private (Admin)
exports.approveApplication = async (req, res) => {
  try {
    const application = await PassApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    if (application.status === 'approved') {
      return res.status(400).json({ success: false, message: 'Application is already approved' });
    }

    // Set validity: 6 months (180 days) from approval date
    const expiry = new Date();
    expiry.setDate(expiry.getDate() + 180);

    application.status = 'approved';
    application.expiryDate = expiry;
    application.passNumber = generatePassNumber();
    application.remarks = req.body.remarks || 'Approved by administrator';

    await application.save();

    const populatedApp = await PassApplication.findById(application._id)
      .populate('studentId', '-password')
      .populate('selectedRoute');

    res.status(200).json({
      success: true,
      message: 'Pass application approved successfully',
      application: populatedApp
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Reject a pass application
// @route   PUT /api/admin/applications/:id/reject
// @access  Private (Admin)
exports.rejectApplication = async (req, res) => {
  try {
    const { remarks } = req.body;
    if (!remarks) {
      return res.status(400).json({ success: false, message: 'Rejection remarks are required' });
    }

    const application = await PassApplication.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    application.status = 'rejected';
    application.remarks = remarks;
    application.passNumber = undefined; // Ensure no pass number is set
    application.expiryDate = undefined;

    await application.save();

    const populatedApp = await PassApplication.findById(application._id)
      .populate('studentId', '-password')
      .populate('selectedRoute');

    res.status(200).json({
      success: true,
      message: 'Pass application rejected successfully',
      application: populatedApp
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Add a route
// @route   POST /api/admin/routes
// @access  Private (Admin)
exports.addRoute = async (req, res) => {
  try {
    const { routeNumber, source, destination, stops, departureTime, arrivalTime, fare } = req.body;

    const routeExists = await Route.findOne({ routeNumber });
    if (routeExists) {
      return res.status(400).json({ success: false, message: 'Route number already exists' });
    }

    const newRoute = await Route.create({
      routeNumber,
      source,
      destination,
      stops: Array.isArray(stops) ? stops : stops.split(',').map(s => s.trim()),
      departureTime,
      arrivalTime,
      fare
    });

    res.status(201).json({
      success: true,
      message: 'Route added successfully',
      route: newRoute
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Update a route
// @route   PUT /api/admin/routes/:id
// @access  Private (Admin)
exports.updateRoute = async (req, res) => {
  try {
    const { routeNumber, source, destination, stops, departureTime, arrivalTime, fare } = req.body;

    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    // Check if new route number collides with other routes
    if (routeNumber && routeNumber !== route.routeNumber) {
      const routeExists = await Route.findOne({ routeNumber });
      if (routeExists) {
        return res.status(400).json({ success: false, message: 'Route number already exists' });
      }
      route.routeNumber = routeNumber;
    }

    if (source) route.source = source;
    if (destination) route.destination = destination;
    if (stops) {
      route.stops = Array.isArray(stops) ? stops : stops.split(',').map(s => s.trim());
    }
    if (departureTime) route.departureTime = departureTime;
    if (arrivalTime) route.arrivalTime = arrivalTime;
    if (fare !== undefined) route.fare = fare;

    await route.save();

    res.status(200).json({
      success: true,
      message: 'Route updated successfully',
      route
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Delete a route
// @route   DELETE /api/admin/routes/:id
// @access  Private (Admin)
exports.deleteRoute = async (req, res) => {
  try {
    const route = await Route.findById(req.params.id);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Route not found' });
    }

    await Route.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Route deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (Admin)
exports.getStudents = async (req, res) => {
  try {
    const { search } = req.query;
    let query = { role: 'student' };

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await User.find(query).select('-password').sort({ fullName: 1 });

    // Append pass details to each student for richer context
    const studentsWithPassInfo = [];
    for (const student of students) {
      const activePass = await PassApplication.findOne({
        studentId: student._id,
        status: 'approved',
        expiryDate: { $gt: new Date() }
      }).populate('selectedRoute');

      studentsWithPassInfo.push({
        ...student.toObject(),
        activePass: activePass || null
      });
    }

    res.status(200).json({
      success: true,
      count: studentsWithPassInfo.length,
      students: studentsWithPassInfo
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
