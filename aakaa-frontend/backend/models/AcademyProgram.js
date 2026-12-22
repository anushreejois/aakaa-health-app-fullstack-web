const mongoose = require('mongoose');

const academyProgramSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['Webinar', 'Workshop', 'Course', 'Mentorship', 'Career Guidance'],
    required: true,
    default: 'Workshop'
  },
  instructorName: { type: String, required: true, trim: true },
  instructorTitle: { type: String, default: 'AakaA Faculty & Clinical Guide', trim: true },
  date: { type: String, required: true, trim: true },
  time: { type: String, default: 'Flexible / Self-Paced', trim: true },
  duration: { type: String, default: '90 mins', trim: true },
  format: {
    type: String,
    enum: ['Live Online', 'Self-Paced', '1-on-1 Cohort'],
    default: 'Live Online'
  },
  price: { type: Number, default: 0 },
  capacity: { type: Number, default: 50 },
  bookedSpots: { type: Number, default: 0 },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
    default: 'All Levels'
  },
  description: { type: String, default: '' },
  highlights: [{ type: String }],
  image: {
    type: String,
    default: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=2920&auto=format&fit=crop'
  },
  meetLink: { type: String, default: '' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('AcademyProgram', academyProgramSchema);
