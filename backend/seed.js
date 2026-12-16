require('dotenv').config();
const mongoose = require('mongoose');
const Vehicle = require('./models/Vehicle');
const Booking = require('./models/Booking');
const { vehicles, initialBookings } = require('./data');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wheelz');
    console.log('Connected to MongoDB for seeding...');

    await Vehicle.deleteMany({});
    await Booking.deleteMany({});

    const insertedVehicles = await Vehicle.insertMany(vehicles);
    const insertedBookings = await Booking.insertMany(initialBookings);

    console.log(`Seeded ${insertedVehicles.length} vehicles and ${insertedBookings.length} booking.`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();