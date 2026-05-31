const express = require('express');
const router = express.Router();
const { getMyApplications, getJobApplications, updateApplicationStatus, withdrawApplication } = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/my', getMyApplications);
router.get('/job/:jobId', authorize('jobposter', 'admin'), getJobApplications);
router.put('/:id/status', authorize('jobposter', 'admin'), updateApplicationStatus);
router.put('/:id/withdraw', authorize('user'), withdrawApplication);

module.exports = router;
