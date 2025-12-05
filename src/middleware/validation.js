const { body, param, validationResult } = require('express-validator');

/**
 * Middleware to handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

/**
 * Validation rules for user registration
 * Includes input sanitization to prevent XSS and injection attacks
 */
const validateRegister = [
  body('username')
    .trim()                                    // Remove whitespace
    .escape()                                  // Sanitize: escape HTML entities
    .notEmpty()
    .withMessage('Username is required')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores')
    .customSanitizer(value => value.toLowerCase()), // Normalize to lowercase
  
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
    .withMessage('Password must contain at least one letter and one number'),
  
  handleValidationErrors
];

/**
 * Validation rules for user login
 * Includes input sanitization
 */
const validateLogin = [
  body('username')
    .trim()
    .escape()                                  // Sanitize input
    .notEmpty()
    .withMessage('Username is required')
    .customSanitizer(value => value.toLowerCase()),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

/**
 * Validation rules for track ID parameter
 */
const validateTrackId = [
  param('id')
    .isUUID()
    .withMessage('Invalid track ID format'),
  
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateTrackId,
  handleValidationErrors
};
