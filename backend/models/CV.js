const mongoose = require('mongoose');

const cvSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'My CV' },
  templateId: { type: String, default: 'modern' },
  templateColor: { type: String, default: '#2563EB' },

  personalInfo: {
    fullName: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    country: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    website: { type: String, default: '' },
    photo: { type: String, default: '' },
    jobTitle: { type: String, default: '' },
    summary: { type: String, default: '' }
  },

  experience: [{
    company: String,
    position: String,
    startDate: String,
    endDate: String,
    current: { type: Boolean, default: false },
    description: String,
    location: String
  }],

  education: [{
    institution: String,
    degree: String,
    field: String,
    startDate: String,
    endDate: String,
    gpa: String,
    description: String
  }],

  skills: [{
    name: String,
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Intermediate' },
    category: { type: String, default: 'Technical' }
  }],

  languages: [{
    name: String,
    proficiency: { type: String, enum: ['Basic', 'Conversational', 'Fluent', 'Native'], default: 'Fluent' }
  }],

  certifications: [{
    name: String,
    issuer: String,
    date: String,
    url: String
  }],

  projects: [{
    name: String,
    description: String,
    technologies: [String],
    url: String,
    startDate: String,
    endDate: String
  }],

  awards: [{
    title: String,
    issuer: String,
    date: String,
    description: String
  }],

  coverLetter: { type: String, default: '' },
  aiScore: { type: Number, default: 0 },
  aiSuggestions: [String],
  isPublic: { type: Boolean, default: false },
  shareToken: { type: String, default: '' },
  downloadCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

cvSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('CV', cvSchema);
