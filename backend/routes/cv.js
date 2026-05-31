const express = require('express');
const router = express.Router();
const { createCV, getMyCVs, getCVById, updateCV, deleteCV, shareCV, getSharedCV, duplicateCV } = require('../controllers/cvController');
const { protect } = require('../middleware/auth');

router.get('/shared/:token', getSharedCV);
router.use(protect);
router.post('/', createCV);
router.get('/', getMyCVs);
router.get('/:id', getCVById);
router.put('/:id', updateCV);
router.delete('/:id', deleteCV);
router.post('/:id/share', shareCV);
router.post('/:id/duplicate', duplicateCV);

module.exports = router;
