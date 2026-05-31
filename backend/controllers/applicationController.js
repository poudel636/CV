const Application = require('../models/Application');
const Notification = require('../models/Notification');
const Job = require('../models/Job');

exports.getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user.id })
      .populate('job', 'title company location type')
      .populate('cv', 'title templateId')
      .sort('-appliedAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.poster.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const apps = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email avatar phone location')
      .populate('cv')
      .sort('-appliedAt');
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status, interviewDate, interviewType, posterNotes, rating } = req.body;
    const app = await Application.findById(req.params.id)
      .populate('job')
      .populate('applicant', 'name email');

    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (app.job.poster.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    app.status = status || app.status;
    if (interviewDate) app.interviewDate = interviewDate;
    if (interviewType) app.interviewType = interviewType;
    if (posterNotes) app.posterNotes = posterNotes;
    if (rating) app.rating = rating;
    await app.save();

    // Notify applicant
    let notifTitle = 'Application Update';
    let notifMsg = `Your application for "${app.job.title}" has been updated`;

    if (status === 'interview') {
      notifTitle = 'Interview Scheduled!';
      notifMsg = `Congratulations! You've been selected for an interview for "${app.job.title}"`;
      if (interviewDate) notifMsg += ` on ${new Date(interviewDate).toLocaleDateString()}`;
    } else if (status === 'offered') {
      notifTitle = 'Job Offer!';
      notifMsg = `You've received a job offer for "${app.job.title}"!`;
    } else if (status === 'rejected') {
      notifTitle = 'Application Update';
      notifMsg = `Your application for "${app.job.title}" was not selected this time.`;
    } else if (status === 'shortlisted') {
      notifTitle = 'Shortlisted!';
      notifMsg = `You've been shortlisted for "${app.job.title}"!`;
    }

    const notification = await Notification.create({
      recipient: app.applicant._id,
      sender: req.user.id,
      type: status === 'interview' ? 'interview_scheduled' : 'application_status',
      title: notifTitle,
      message: notifMsg,
      data: { jobId: app.job._id, applicationId: app._id, status }
    });

    const io = req.app.get('io');
    io.to(app.applicant._id.toString()).emit('notification', notification);

    res.json(app);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.withdrawApplication = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (app.applicant.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });
    app.status = 'withdrawn';
    await app.save();
    res.json({ message: 'Application withdrawn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
