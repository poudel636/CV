const User = require('../models/User');
const CV = require('../models/CV');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalCVs, totalJobs, totalApplications,
      activeUsers, jobPosters, pendingApplications] = await Promise.all([
      User.countDocuments(),
      CV.countDocuments(),
      Job.countDocuments(),
      Application.countDocuments(),
      User.countDocuments({ isActive: true, role: 'user' }),
      User.countDocuments({ role: 'jobposter' }),
      Application.countDocuments({ status: 'pending' })
    ]);

    const recentUsers = await User.find().sort('-createdAt').limit(5).select('name email role createdAt avatar');
    const recentJobs = await Job.find().sort('-createdAt').limit(5).populate('poster', 'name company');

    // Monthly signups (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlySignups = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      stats: { totalUsers, totalCVs, totalJobs, totalApplications, activeUsers, jobPosters, pendingApplications },
      recentUsers,
      recentJobs,
      monthlySignups
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { role, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { isActive, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive, role },
      { new: true }
    ).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    await CV.deleteMany({ user: req.params.id });
    res.json({ message: 'User and associated data deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };

    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('poster', 'name company email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ jobs, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleJobFeatured = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    job.isFeatured = !job.isFeatured;
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sendBroadcast = async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    const query = targetRole ? { role: targetRole } : {};
    const users = await User.find(query).select('_id');

    const notifications = users.map(u => ({
      recipient: u._id,
      type: 'admin_message',
      title,
      message
    }));

    await Notification.insertMany(notifications);

    const io = req.app.get('io');
    users.forEach(u => {
      io.to(u._id.toString()).emit('notification', { title, message, type: 'admin_message' });
    });

    res.json({ message: `Broadcast sent to ${users.length} users` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
