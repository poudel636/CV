const express = require('express');
const router = express.Router();
const { generateCoverLetter, analyzeCVScore, suggestTemplate, improveSection } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/cover-letter', generateCoverLetter);
router.post('/analyze-cv', analyzeCVScore);
router.post('/suggest-template', suggestTemplate);
router.post('/improve-section', improveSection);

module.exports = router;
