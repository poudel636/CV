const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const User = require('../models/User');

exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, poster: req.user.id, company: req.user.company || req.body.company });
    await User.findByIdAndUpdate(req.user.id, { $inc: { jobsPosted: 1 } });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobs = async (req, res) => {
  try {
    const { search, type, category, location, experience, page = 1, limit = 10 } = req.query;
    const query = { isActive: true };

    if (search) query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ];
    if (type) query.type = type;
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (experience) query.experienceLevel = experience;

    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('poster', 'name company companyLogo')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ jobs, total, pages: Math.ceil(total / limit), page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('poster', 'name company companyLogo companyWebsite');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    job.views += 1;
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await job.deleteOne();
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ poster: req.user.id }).sort('-createdAt');
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.applyJob = async (req, res) => {
  try {
    const { cvId, coverLetter } = req.body;
    const job = await Job.findById(req.params.id).populate('poster');
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const existing = await Application.findOne({ job: req.params.id, applicant: req.user.id });
    if (existing) return res.status(400).json({ message: 'Already applied to this job' });

    const application = await Application.create({
      job: req.params.id,
      applicant: req.user.id,
      cv: cvId,
      coverLetter
    });

    job.applicationsCount += 1;
    await job.save();
    await User.findByIdAndUpdate(req.user.id, { $inc: { applicationsCount: 1 } });

    // Notify job poster
    const notification = await Notification.create({
      recipient: job.poster._id,
      sender: req.user.id,
      type: 'application_received',
      title: 'New Job Application',
      message: `${req.user.name} applied for "${job.title}"`,
      data: { jobId: job._id, applicationId: application._id, applicantId: req.user.id }
    });

    // Real-time notification via socket
    const io = req.app.get('io');
    io.to(job.poster._id.toString()).emit('notification', notification);

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
