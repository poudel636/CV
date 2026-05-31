const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cv: { type: mongoose.Schema.Types.ObjectId, ref: 'CV', required: true },
  coverLetter: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  interviewDate: { type: Date },
  interviewType: { type: String, enum: ['phone', 'video', 'in-person'], default: 'video' },
  interviewNotes: { type: String, default: '' },
  posterNotes: { type: String, default: '' },
  rating: { type: Number, min: 1, max: 5 },
  appliedAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

applicationSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
