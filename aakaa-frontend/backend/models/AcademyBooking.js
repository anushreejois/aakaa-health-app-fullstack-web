const mongoose = require('mongoose');

const academyBookingSchema = new mongoose.Schema({
  userName: { type: String, required: true, trim: true },
  userEmail: { type: String, required: true, trim: true, lowercase: true },
  userPhone: { type: String, default: '', trim: true },
  role: { type: String, default: 'Psychology / Therapy Student', trim: true },
  programId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademyProgram', required: true },
  amount: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled', 'Pending Verification'],
    default: 'Pending Verification'
  },
  meetLink: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('AcademyBooking', academyBookingSchema);
