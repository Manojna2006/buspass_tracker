const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Route = require('../models/Route');
const PassApplication = require('../models/PassApplication');

// Load env
dotenv.config();

const seedData = async () => {
  try {
    // Connect to DB
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bus_pass_db';
    console.log(`Connecting to ${connStr} for seeding...`);
    await mongoose.connect(connStr);

    // Clean existing data
    console.log('Clearing existing routes and admin accounts...');
    await Route.deleteMany({});
    
    // We only delete admin users to keep registered students, or delete all for clean state
    // Let's delete the seed admin to recreate it clean
    await User.deleteMany({ email: 'admin@college.edu' });

    // Seed Admin User
    console.log('Seeding Administrator...');
    await User.create({
      fullName: 'System Administrator',
      email: 'admin@college.edu',
      password: 'admin123', // Will be hashed by mongoose pre-save hook
      role: 'admin',
      phoneNumber: '9876543210',
      profilePhoto: ''
    });
    console.log('Admin user seeded: admin@college.edu / admin123');

    // Seed Routes
    console.log('Seeding Route schedules...');
    const routes = [
      {
        routeNumber: 'R-101',
        source: 'Central Station Terminal',
        destination: 'College Campus Main Gate',
        stops: ['Central Station Terminal', 'Metro Junction', 'Galaxy Mall', 'Technopark Bypass', 'College Campus Main Gate'],
        departureTime: '08:00 AM',
        arrivalTime: '08:45 AM',
        fare: 50
      },
      {
        routeNumber: 'R-102',
        source: 'Downtown Square Bus Bay',
        destination: 'College Campus Main Gate',
        stops: ['Downtown Square Bus Bay', 'West End Crossing', 'North Avenue Road', 'Lakeview Gardens', 'College Campus Main Gate'],
        departureTime: '08:15 AM',
        arrivalTime: '09:05 AM',
        fare: 65
      },
      {
        routeNumber: 'R-103',
        source: 'Suburban Hub Stand',
        destination: 'College Campus Main Gate',
        stops: ['Suburban Hub Stand', 'Forest View Point', 'Green Valley Residency', 'South Gate Intersection', 'College Campus Main Gate'],
        departureTime: '07:45 AM',
        arrivalTime: '08:40 AM',
        fare: 55
      },
      {
        routeNumber: 'R-104',
        source: 'East Side Metro Station',
        destination: 'College Campus Main Gate',
        stops: ['East Side Metro Station', 'Bridge Plaza', 'Aviation Academy Corner', 'College Campus Main Gate'],
        departureTime: '08:30 AM',
        arrivalTime: '09:15 AM',
        fare: 45
      }
    ];

    await Route.insertMany(routes);
    console.log(`${routes.length} routes seeded successfully!`);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`);
    process.exit(1);
  }
};

seedData();
