const User = require('../models/User');
const Route = require('../models/Route');
const PassApplication = require('../models/PassApplication');

// @desc    Get student profile
// @route   GET /api/student/profile
// @access  Private (Student/Admin)
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.status(200).json({ success: true, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update student profile
// @route   PUT /api/student/profile
// @access  Private (Student)
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const { fullName, rollNumber, department, year, phoneNumber, password } = req.body;

    if (fullName) user.fullName = fullName;
    if (rollNumber) user.rollNumber = rollNumber;
    if (department) user.department = department;
    if (year) user.year = year;
    if (phoneNumber) user.phoneNumber = phoneNumber;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      }
      user.password = password; // Pre-save middleware will hash it
    }

    if (req.file) {
      user.profilePhoto = `/uploads/${req.file.filename}`;
    }

    await user.save();

    const updatedUser = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      rollNumber: user.rollNumber,
      department: user.department,
      year: user.year,
      phoneNumber: user.phoneNumber,
      profilePhoto: user.profilePhoto,
      role: user.role
    };

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get all available routes
// @route   GET /api/routes
// @access  Private
exports.getRoutes = async (req, res) => {
  try {
    const routes = await Route.find().sort({ routeNumber: 1 });
    res.status(200).json({ success: true, count: routes.length, routes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Apply for a new bus pass
// @route   POST /api/pass/apply
// @access  Private (Student)
exports.applyPass = async (req, res) => {
  try {
    const { selectedRoute } = req.body;

    if (!selectedRoute) {
      return res.status(400).json({ success: false, message: 'Please select a route' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload Student ID proof document' });
    }

    // Check if the route exists
    const route = await Route.findById(selectedRoute);
    if (!route) {
      return res.status(404).json({ success: false, message: 'Selected route does not exist' });
    }

    // Rule: Prevent multiple active passes for a student.
    // Active pass is: status = 'pending' or (status = 'approved' and expiryDate > now)
    const existingActivePass = await PassApplication.findOne({
      studentId: req.user.id,
      $or: [
        { status: 'pending' },
        {
          status: 'approved',
          expiryDate: { $gt: new Date() }
        }
      ]
    });

    if (existingActivePass) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending application or an active approved pass. Duplicate applications are not allowed.'
      });
    }

    const studentIdProof = `/uploads/${req.file.filename}`;

    const newApplication = await PassApplication.create({
      studentId: req.user.id,
      selectedRoute,
      status: 'pending',
      studentIdProof
    });

    res.status(201).json({
      success: true,
      message: 'Bus pass application submitted successfully',
      application: newApplication
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get student pass history
// @route   GET /api/pass/history
// @access  Private (Student)
exports.getPassHistory = async (req, res) => {
  try {
    const applications = await PassApplication.find({ studentId: req.user.id })
      .populate('studentId', '-password')
      .populate('selectedRoute')
      .sort({ applicationDate: -1 });

    res.status(200).json({ success: true, count: applications.length, applications });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Renew an expired pass
// @route   PUT /api/pass/renew/:id
// @access  Private (Student)
exports.renewPass = async (req, res) => {
  try {
    const application = await PassApplication.findOne({ _id: req.params.id, studentId: req.user.id });

    if (!application) {
      return res.status(404).json({ success: false, message: 'Pass application not found' });
    }

    // Check if there is already another active or pending application
    // (excluding this current application, although since we're updating it, we need to check if there are others)
    const otherActivePass = await PassApplication.findOne({
      studentId: req.user.id,
      _id: { $ne: application._id },
      $or: [
        { status: 'pending' },
        {
          status: 'approved',
          expiryDate: { $gt: new Date() }
        }
      ]
    });

    if (otherActivePass) {
      return res.status(400).json({
        success: false,
        message: 'You cannot renew because you have another active approved pass or pending application.'
      });
    }

    // Can renew any pass that is either expired, rejected, or we just want to apply for renewal.
    // Reset status to pending, updates dates
    application.status = 'pending';
    application.remarks = '';
    application.passNumber = undefined; // Will regenerate on new approval
    application.applicationDate = new Date();
    application.expiryDate = undefined;

    // If new route is selected
    if (req.body.selectedRoute) {
      const route = await Route.findById(req.body.selectedRoute);
      if (!route) {
        return res.status(404).json({ success: false, message: 'Selected route does not exist' });
      }
      application.selectedRoute = req.body.selectedRoute;
    }

    // If new ID proof is uploaded
    if (req.file) {
      application.studentIdProof = `/uploads/${req.file.filename}`;
    }

    await application.save();

    // Populate student and route for the response
    const populated = await PassApplication.findById(application._id)
      .populate('studentId', '-password')
      .populate('selectedRoute');

    res.status(200).json({
      success: true,
      message: 'Pass renewal application submitted successfully',
      application: populated
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};
