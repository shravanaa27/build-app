import Joi from 'joi';

// Phone number validation regex (international format)
const phoneRegex = /^\+[1-9]\d{1,14}$/;

// Email validation schema
const emailSchema = Joi.string().email().messages({
  'string.email': 'Please provide a valid email address'
});

// Phone validation schema
const phoneSchema = Joi.string().pattern(phoneRegex).messages({
  'string.pattern.base': 'Please provide a valid phone number in international format (e.g., +1234567890)'
});

export const authSchemas = {
  signup: Joi.object({
    email: emailSchema.when('phone', {
      is: Joi.exist(),
      then: Joi.optional(),
      otherwise: Joi.required()
    }),
    phone: phoneSchema.when('email', {
      is: Joi.exist(),
      then: Joi.optional(),
      otherwise: Joi.required()
    })
  }).or('email', 'phone').messages({
    'object.missing': 'Either email or phone number is required'
  }),

  login: Joi.object({
    email: emailSchema.when('phone', {
      is: Joi.exist(),
      then: Joi.optional(),
      otherwise: Joi.required()
    }),
    phone: phoneSchema.when('email', {
      is: Joi.exist(),
      then: Joi.optional(),
      otherwise: Joi.required()
    })
  }).or('email', 'phone').messages({
    'object.missing': 'Either email or phone number is required'
  }),

  verifyOtp: Joi.object({
    userId: Joi.string().required().messages({
      'any.required': 'User ID is required',
      'string.empty': 'User ID cannot be empty'
    }),
    otpCode: Joi.string().length(6).pattern(/^\d+$/).required().messages({
      'any.required': 'OTP code is required',
      'string.length': 'OTP code must be exactly 6 digits',
      'string.pattern.base': 'OTP code must contain only numbers'
    })
  }),

  resendOtp: Joi.object({
    userId: Joi.string().required().messages({
      'any.required': 'User ID is required',
      'string.empty': 'User ID cannot be empty'
    })
  })
};