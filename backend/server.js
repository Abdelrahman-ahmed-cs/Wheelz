require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const Vehicle = require('./models/Vehicle');
const Booking = require('./models/Booking');

const app = express();
app.use(cors());
app.use(express.json());
// Serve the Phase 1 pages, so the whole site runs from http://localhost:PORT
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// Bad JSON body -> 400
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON.' });
  next(err);
});

const isValidObjectId = id => mongoose.Types.ObjectId.isValid(id);
const findVehicleByParam = async param => {
  if (isValidObjectId(param)) {
    const byObjId = await Vehicle.findById(param);
    if (byObjId) return byObjId;
  }
  return Vehicle.findOne({ id: param });
};

// Wrong id format (not a MongoDB ObjectId or a slug like 'corniche-compact') -> 400
app.param('id', (req, res, next, id) => {
  if (!/^[a-z0-9-]+$/i.test(id)) return res.status(400).json({ error: 'Invalid vehicle ID.' });
  next();
});

// ==================== MAIN COLLECTION: /api/vehicles ====================

// GET /api/vehicles (supports ?category=, ?pickup=, ?gearbox=, ?type=, ?maxRate=)
app.get('/api/vehicles', async (req, res) => {
  try {
    const { category, pickup, gearbox, type, maxRate } = req.query;
    const filter = {};

    if (pickup) filter.point = pickup;
    if (gearbox) filter.gearbox = gearbox;
    if (type) filter.type = type;
    if (maxRate) filter.rate = { $lte: Number(maxRate) };

    if (category) {
      if (category === 'city') {
        filter.seats = { $lte: 5 };
        filter.rate = { ...(filter.rate || {}), $lt: 1700 };
      } else if (category === 'family') {
        filter.seats = { $gte: 5 };
      } else if (category === 'suv') {
        filter.image = { $regex: /suv|crossover/i };
      } else if (category === 'driver') {
        filter.driver = true;
      }
    }

    const vehicles = await Vehicle.find(filter).sort({ createdAt: 1 });
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch vehicles.' });
  }
});

// GET /api/vehicles/:id (supports MongoDB _id or slug id)
app.get('/api/vehicles/:id', async (req, res) => {
  try {
    const vehicle = await findVehicleByParam(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found.' });
    res.json(vehicle);
  } catch (err) {
    res.status(400).json({ error: 'Invalid vehicle ID.' });
  }
});

// POST /api/vehicles
app.post('/api/vehicles', async (req, res) => {
  try {
    const { name, provider, rate, seats } = req.body;
    if (!name || !provider || rate === undefined || seats === undefined) {
      return res.status(400).json({ error: 'Missing required fields: name, provider, rate, and seats are required.' });
    }
    const slug = req.body.id || name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4);
    const vehicle = await Vehicle.create({ ...req.body, id: slug });
    res.status(201).json(vehicle);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Invalid vehicle data.' });
  }
});

// PUT /api/vehicles/:id
app.put('/api/vehicles/:id', async (req, res) => {
  try {
    if (!req.body || !Object.keys(req.body).length) return res.status(400).json({ error: 'No fields to update were sent.' });
    const existing = await findVehicleByParam(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Vehicle not found.' });

    const updated = await Vehicle.findByIdAndUpdate(existing._id, req.body, {
      new: true,
      runValidators: true
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to update vehicle.' });
  }
});

// DELETE /api/vehicles/:id
app.delete('/api/vehicles/:id', async (req, res) => {
  try {
    const existing = await findVehicleByParam(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Vehicle not found.' });

    await Vehicle.findByIdAndDelete(existing._id);
    res.json({ message: 'Vehicle deleted successfully.', id: existing.id });
  } catch (err) {
    res.status(400).json({ error: 'Invalid vehicle ID.' });
  }
});

// ==================== SECOND COLLECTION: /api/bookings ====================

// GET /api/bookings
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
});

// POST /api/bookings
app.post('/api/bookings', async (req, res) => {
  try {
    const { carId, carName, driverName, mobile, age, start, end, days, base, trip, due, mileage } = req.body;
    if (!carId || !driverName || !mobile || !start || !end) {
      return res.status(400).json({ error: 'Missing required booking fields (carId, driverName, mobile, start, end).' });
    }
    const voucher = req.body.voucher || 'WZ-' + Math.floor(1000 + Math.random() * 9000);
    const booking = await Booking.create({
      ...req.body,
      voucher,
      carName: carName || carId,
      age: Number(age) || 25,
      days: Number(days) || 1,
      base: Number(base) || 0,
      trip: Number(trip) || 0,
      due: Number(due) || 0,
      mileage: Number(mileage) || 150
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not create booking.' });
  }
});

// PATCH /api/bookings/:voucher/cancel (supports cancelling from summary/rentals)
app.patch('/api/bookings/:voucher/cancel', async (req, res) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { voucher: req.params.voucher },
      { status: 'cancelled' },
      { new: true }
    );
    if (!booking) return res.status(404).json({ error: 'Booking not found.' });
    res.json(booking);
  } catch (err) {
    res.status(400).json({ error: 'Invalid booking request.' });
  }
});

// Unknown API route -> 404
app.use('/api', (req, res) => res.status(404).json({ error: 'Route not found.' }));

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wheelz')
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Wheelz API running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });