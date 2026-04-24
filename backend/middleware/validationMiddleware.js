/**
 * Input Validation Middleware
 * Uses express-validator for request validation
 */

const { body, validationResult } = require('express-validator');

/**
 * Handle validation results
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

/**
 * User registration validation rules
 */
const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .matches(/\d/).withMessage('Password must contain at least one number'),

  handleValidation,
];

/**
 * User login validation rules
 */
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),

  handleValidation,
];

/**
 * Interview creation validation rules
 */
const validateCreateInterview = [
  body('type')
    .optional()
    .isIn(['mixed', 'DSA', 'Full Stack', 'Compiler Design', 'Core CS'])
    .withMessage('Invalid interview type'),

  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Invalid difficulty level'),

  body('totalQuestions')
    .optional()
    .isInt({ min: 3, max: 20 })
    .withMessage('Total questions must be between 3 and 20'),

  handleValidation,
];

/**
 * Answer submission validation rules
 */
const validateSubmitAnswer = [
  body('answer')
    .trim()
    .notEmpty().withMessage('Answer cannot be empty')
    .isLength({ max: 5000 }).withMessage('Answer cannot exceed 5000 characters'),

  handleValidation,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateCreateInterview,
  validateSubmitAnswer,
};
