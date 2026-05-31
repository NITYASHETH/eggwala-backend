const express = require('express');
const router = express.Router();
const franchiseController = require('../controllers/franchiseController');
const { validateFranchiseInquiry } = require('../middleware/validateFranchise');
const { franchiseRateLimiter } = require('../middleware/rateLimiter');

// POST /api/franchise
router.post('/', franchiseRateLimiter, validateFranchiseInquiry, franchiseController.submitInquiry);

module.exports = router;
