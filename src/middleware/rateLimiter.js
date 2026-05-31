const rateLimit = require('express-rate-limit');

// Rate limiter for franchise inquiries
// Restricts each IP to 5 submissions per 15 minutes
const franchiseRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    success: false,
    message: 'Too many franchise inquiries submitted from this IP. Please try again after 15 minutes.'
  },
  // Ensure we return a JSON response with a 429 status code
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  }
});

module.exports = {
  franchiseRateLimiter
};
