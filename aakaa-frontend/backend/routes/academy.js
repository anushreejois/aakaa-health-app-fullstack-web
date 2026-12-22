const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AcademyProgram = require('../models/AcademyProgram');
const AcademyBooking = require('../models/AcademyBooking');

// @route   GET /api/academy/programs
// @desc    Get all active academy programs (public) or all programs (if ?all=true)
router.get('/programs', async (req, res) => {
  try {
    const filter = {};
    if (req.query.all !== 'true') {
      filter.isActive = true;
    }
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    const programs = await AcademyProgram.find(filter).sort({ createdAt: -1 }).lean();
    res.json(programs);
  } catch (err) {
    console.error('Error fetching academy programs:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST /api/academy/programs
// @desc    Create a new webinar, workshop, or course (Admin only)
router.post('/programs', auth, async (req, res) => {
  try {
    const {
      title,
      category,
      instructorName,
      instructorTitle,
      date,
      time,
      duration,
      format,
      price,
      capacity,
      level,
      description,
      highlights,
      image,
      meetLink,
      isActive
    } = req.body;

    if (!title || !instructorName || !date) {
      return res.status(400).json({ msg: 'Title, instructor name, and date/schedule are required.' });
    }

    const newProgram = new AcademyProgram({
      title,
      category: category || 'Workshop',
      instructorName,
      instructorTitle: instructorTitle || 'AakaA Faculty & Clinical Guide',
      date,
      time: time || 'Flexible / Self-Paced',
      duration: duration || '90 mins',
      format: format || 'Live Online',
      price: Number(price) || 0,
      capacity: Number(capacity) || 50,
      level: level || 'All Levels',
      description: description || '',
      highlights: Array.isArray(highlights) ? highlights.filter(Boolean) : [],
      image: image || 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2920&auto=format&fit=crop',
      meetLink: meetLink || '',
      isActive: isActive !== undefined ? isActive : true
    });

    const saved = await newProgram.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating academy program:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   PATCH /api/academy/programs/:id
// @desc    Update an academy program (Admin only)
router.patch('/programs/:id', auth, async (req, res) => {
  try {
    const updated = await AcademyProgram.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    if (!updated) return res.status(404).json({ msg: 'Program not found' });
    res.json(updated);
  } catch (err) {
    console.error('Error updating academy program:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   DELETE /api/academy/programs/:id
// @desc    Delete an academy program (Admin only)
router.delete('/programs/:id', auth, async (req, res) => {
  try {
    const deleted = await AcademyProgram.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ msg: 'Program not found' });
    res.json({ msg: 'Program removed' });
  } catch (err) {
    console.error('Error deleting academy program:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   POST /api/academy/bookings
// @desc    Register for a webinar, workshop, or course (Public)
router.post('/bookings', async (req, res) => {
  try {
    const { userName, userEmail, userPhone, role, programId, notes } = req.body;

    if (!userName || !userEmail || !programId) {
      return res.status(400).json({ msg: 'Name, email, and program selection are required.' });
    }

    const program = await AcademyProgram.findById(programId);
    if (!program) {
      return res.status(404).json({ msg: 'Program not found.' });
    }

    if (program.capacity && program.bookedSpots >= program.capacity) {
      return res.status(400).json({ msg: 'This cohort is currently full.' });
    }

    const normalizedEmail = userEmail.trim().toLowerCase();
    const existing = await AcademyBooking.findOne({
      userEmail: normalizedEmail,
      programId,
      status: { $ne: 'cancelled' }
    });
    if (existing) {
      return res.status(400).json({ msg: 'You are already registered for this program!' });
    }

    const booking = new AcademyBooking({
      userName: userName.trim(),
      userEmail: normalizedEmail,
      userPhone: (userPhone || '').trim(),
      role: role || 'Psychology / Therapy Student',
      programId,
      amount: program.price || 0,
      status: program.price === 0 ? 'confirmed' : 'Pending Verification',
      meetLink: program.meetLink || '',
      notes: notes || ''
    });

    const savedBooking = await booking.save();

    program.bookedSpots = (program.bookedSpots || 0) + 1;
    await program.save();

    const populated = await AcademyBooking.findById(savedBooking._id).populate('programId');
    res.status(201).json(populated);
  } catch (err) {
    console.error('Error creating academy booking:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   GET /api/academy/bookings
// @desc    Get all academy registrations (Admin only)
router.get('/bookings', auth, async (req, res) => {
  try {
    const bookings = await AcademyBooking.find()
      .populate('programId')
      .sort({ createdAt: -1 })
      .lean();
    res.json(bookings);
  } catch (err) {
    console.error('Error fetching academy bookings:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// @route   PATCH /api/academy/bookings/:id
// @desc    Update academy booking status or meetLink (Admin only)
router.patch('/bookings/:id', auth, async (req, res) => {
  try {
    const updated = await AcademyBooking.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    ).populate('programId');
    if (!updated) return res.status(404).json({ msg: 'Registration not found' });
    res.json(updated);
  } catch (err) {
    console.error('Error updating academy booking:', err.message);
    res.status(500).json({ msg: 'Server Error' });
  }
});

module.exports = router;
