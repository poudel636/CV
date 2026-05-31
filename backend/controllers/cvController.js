const CV = require('../models/CV');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

exports.createCV = async (req, res) => {
  try {
    const cv = await CV.create({ ...req.body, user: req.user.id });
    await User.findByIdAndUpdate(req.user.id, { $inc: { cvCount: 1 } });
    res.status(201).json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMyCVs = async (req, res) => {
  try {
    const cvs = await CV.find({ user: req.user.id }).sort('-updatedAt');
    res.json(cvs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getCVById = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id).populate('user', 'name email avatar');
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    if (cv.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCV = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    if (cv.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    const updated = await CV.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCV = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    if (cv.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await cv.deleteOne();
    await User.findByIdAndUpdate(req.user.id, { $inc: { cvCount: -1 } });
    res.json({ message: 'CV deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.shareCV = async (req, res) => {
  try {
    const cv = await CV.findById(req.params.id);
    if (!cv) return res.status(404).json({ message: 'CV not found' });
    if (cv.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    if (!cv.shareToken) cv.shareToken = uuidv4();
    cv.isPublic = true;
    await cv.save();

    res.json({ shareToken: cv.shareToken, shareUrl: `${process.env.CLIENT_URL}/cv/shared/${cv.shareToken}` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSharedCV = async (req, res) => {
  try {
    const cv = await CV.findOne({ shareToken: req.params.token, isPublic: true })
      .populate('user', 'name email avatar');
    if (!cv) return res.status(404).json({ message: 'CV not found or not public' });
    cv.downloadCount += 1;
    await cv.save();
    res.json(cv);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.duplicateCV = async (req, res) => {
  try {
    const original = await CV.findById(req.params.id);
    if (!original) return res.status(404).json({ message: 'CV not found' });
    if (original.user.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    const copy = original.toObject();
    delete copy._id;
    copy.title = `${copy.title} (Copy)`;
    copy.shareToken = '';
    copy.isPublic = false;
    copy.createdAt = Date.now();
    copy.updatedAt = Date.now();

    const newCV = await CV.create(copy);
    res.status(201).json(newCV);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
