const { body, validationResult } = require('express-validator');

const validateFranchiseInquiry = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters')
    .escape(),
  
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[+]?[0-9\s\-()]{10,20}$/).withMessage('Valid phone number is required (10-20 digits, symbols like +, -, (), and spaces allowed)'),
    
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),
    
  body('city')
    .trim()
    .notEmpty().withMessage('City is required')
    .isLength({ max: 100 }).withMessage('City name must not exceed 100 characters')
    .escape(),
    
  body('investment')
    .trim()
    .notEmpty().withMessage('Investment amount is required')
    .isIn([
      'Under $25,000 / Less than ₹20 Lakhs',
      '$25,000 - $50,000 / ₹20 - ₹40 Lakhs',
      '$50,000 - $100,000 / ₹40 - ₹80 Lakhs',
      '$100,000+ / ₹80 Lakhs+'
    ]).withMessage('Please select a valid investment level from the options'),
    
  body('message')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Message must not exceed 1000 characters')
    .escape(),
    
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  validateFranchiseInquiry
};
