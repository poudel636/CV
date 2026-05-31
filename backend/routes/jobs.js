const express = require('express');
const router = express.Router();
const { createJob, getJobs, getJobById, updateJob, deleteJob, getMyJobs, applyJob } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getJobs);
router.get('/:id', getJobById);
router.use(protect);
router.post('/', authorize('jobposter', 'admin'), createJob);
router.get('/my/posted', authorize('jobposter', 'admin'), getMyJobs);
router.put('/:id', authorize('jobposter', 'admin'), updateJob);
router.delete('/:id', authorize('jobposter', 'admin'), deleteJob);
router.post('/:id/apply', authorize('user'), applyJob);

module.exports = router;
