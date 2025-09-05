import { Validator, AsyncValidator, FunctionValidator } from '../core/Validator.js';

/**
 * Required field validator
 */
export class RequiredValidator extends Validator {
  constructor(message = 'This field is required') {
    super(message);
    this.isRequired = true;
  }

  validate(value, context = {}) {
    const isEmpty = this.isEmpty(value);
    return this.createResult(!isEmpty);
  }
}

/**
 * String length validators
 */
export class MinLengthValidator extends Validator {
  constructor(minLength, message = null) {
    super(message || `Minimum length is ${minLength} characters`);
    this.minLength = minLength;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const length = String(value).length;
    return this.createResult(length >= this.minLength);
  }
}

export class MaxLengthValidator extends Validator {
  constructor(maxLength, message = null) {
    super(message || `Maximum length is ${maxLength} characters`);
    this.maxLength = maxLength;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const length = String(value).length;
    return this.createResult(length <= this.maxLength);
  }
}

export class LengthValidator extends Validator {
  constructor(minLength, maxLength, message = null) {
    super(message || `Length must be between ${minLength} and ${maxLength} characters`);
    this.minLength = minLength;
    this.maxLength = maxLength;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const length = String(value).length;
    return this.createResult(length >= this.minLength && length <= this.maxLength);
  }
}

/**
 * Numeric validators
 */
export class NumericValidator extends Validator {
  constructor(message = 'Must be a valid number') {
    super(message);
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const num = Number(value);
    return this.createResult(!isNaN(num) && isFinite(num));
  }
}

export class IntegerValidator extends Validator {
  constructor(message = 'Must be a valid integer') {
    super(message);
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const num = Number(value);
    return this.createResult(Number.isInteger(num));
  }
}

export class MinValueValidator extends Validator {
  constructor(minValue, message = null) {
    super(message || `Minimum value is ${minValue}`);
    this.minValue = minValue;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const num = Number(value);
    if (isNaN(num)) {
      return this.createResult(false, 'Must be a valid number');
    }

    return this.createResult(num >= this.minValue);
  }
}

export class MaxValueValidator extends Validator {
  constructor(maxValue, message = null) {
    super(message || `Maximum value is ${maxValue}`);
    this.maxValue = maxValue;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const num = Number(value);
    if (isNaN(num)) {
      return this.createResult(false, 'Must be a valid number');
    }

    return this.createResult(num <= this.maxValue);
  }
}

export class RangeValidator extends Validator {
  constructor(minValue, maxValue, message = null) {
    super(message || `Value must be between ${minValue} and ${maxValue}`);
    this.minValue = minValue;
    this.maxValue = maxValue;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const num = Number(value);
    if (isNaN(num)) {
      return this.createResult(false, 'Must be a valid number');
    }

    return this.createResult(num >= this.minValue && num <= this.maxValue);
  }
}

/**
 * Format validators using regex
 */
export class EmailValidator extends Validator {
  constructor(message = 'Must be a valid email address') {
    super(message);
    this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    return this.createResult(this.emailRegex.test(String(value)));
  }
}

export class URLValidator extends Validator {
  constructor(message = 'Must be a valid URL') {
    super(message);
    this.urlRegex = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    return this.createResult(this.urlRegex.test(String(value)));
  }
}

export class PhoneValidator extends Validator {
  constructor(message = 'Must be a valid phone number') {
    super(message);
    // Supports various phone formats
    this.phoneRegex = /^[\+]?[1-9][\d]{0,15}$|^[\+]?[(]?[\d\s\-\.\(\)]{10,}$/;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    // Remove common separators and spaces
    const cleanedValue = String(value).replace(/[\s\-\.\(\)]/g, '');
    return this.createResult(this.phoneRegex.test(cleanedValue));
  }
}

export class RegexValidator extends Validator {
  constructor(regex, message = 'Invalid format') {
    super(message);
    this.regex = regex;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    return this.createResult(this.regex.test(String(value)));
  }
}

/**
 * Password validators
 */
export class PasswordStrengthValidator extends Validator {
  constructor(options = {}) {
    const defaults = {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?'
    };
    
    const config = { ...defaults, ...options };
    super(options.message || 'Password does not meet strength requirements');
    
    this.config = config;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const password = String(value);
    const issues = [];

    if (password.length < this.config.minLength) {
      issues.push(`at least ${this.config.minLength} characters`);
    }

    if (this.config.requireUppercase && !/[A-Z]/.test(password)) {
      issues.push('an uppercase letter');
    }

    if (this.config.requireLowercase && !/[a-z]/.test(password)) {
      issues.push('a lowercase letter');
    }

    if (this.config.requireNumbers && !/\d/.test(password)) {
      issues.push('a number');
    }

    if (this.config.requireSpecialChars) {
      const specialCharsRegex = new RegExp(`[${this.config.specialChars.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}]`);
      if (!specialCharsRegex.test(password)) {
        issues.push('a special character');
      }
    }

    if (issues.length > 0) {
      const message = `Password must contain ${issues.join(', ')}`;
      return this.createResult(false, message);
    }

    return this.createResult(true);
  }
}

export class PasswordConfirmValidator extends Validator {
  constructor(passwordField = 'password', message = 'Passwords do not match') {
    super(message);
    this.passwordField = passwordField;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const { formData = {} } = context;
    const password = formData[this.passwordField];
    
    return this.createResult(value === password);
  }
}

/**
 * Date validators
 */
export class DateValidator extends Validator {
  constructor(message = 'Must be a valid date') {
    super(message);
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const date = new Date(value);
    return this.createResult(!isNaN(date.getTime()));
  }
}

export class MinDateValidator extends Validator {
  constructor(minDate, message = null) {
    super(message);
    this.minDate = new Date(minDate);
    if (!message) {
      this.message = `Date must be after ${this.minDate.toLocaleDateString()}`;
    }
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return this.createResult(false, 'Must be a valid date');
    }

    return this.createResult(date >= this.minDate);
  }
}

export class MaxDateValidator extends Validator {
  constructor(maxDate, message = null) {
    super(message);
    this.maxDate = new Date(maxDate);
    if (!message) {
      this.message = `Date must be before ${this.maxDate.toLocaleDateString()}`;
    }
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const date = new Date(value);
    if (isNaN(date.getTime())) {
      return this.createResult(false, 'Must be a valid date');
    }

    return this.createResult(date <= this.maxDate);
  }
}

export class AgeValidator extends Validator {
  constructor(minAge, maxAge = null, message = null) {
    super(message);
    this.minAge = minAge;
    this.maxAge = maxAge;
    
    if (!message) {
      if (maxAge) {
        this.message = `Age must be between ${minAge} and ${maxAge} years`;
      } else {
        this.message = `Must be at least ${minAge} years old`;
      }
    }
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const birthDate = new Date(value);
    if (isNaN(birthDate.getTime())) {
      return this.createResult(false, 'Must be a valid date');
    }

    const today = new Date();
    const age = Math.floor((today - birthDate) / (365.25 * 24 * 60 * 60 * 1000));

    if (age < this.minAge) {
      return this.createResult(false);
    }

    if (this.maxAge && age > this.maxAge) {
      return this.createResult(false);
    }

    return this.createResult(true);
  }
}

/**
 * Array/Select validators
 */
export class ArrayLengthValidator extends Validator {
  constructor(minLength, maxLength = null, message = null) {
    super(message);
    this.minLength = minLength;
    this.maxLength = maxLength;
    
    if (!message) {
      if (maxLength) {
        this.message = `Must select between ${minLength} and ${maxLength} items`;
      } else {
        this.message = `Must select at least ${minLength} item(s)`;
      }
    }
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    if (!Array.isArray(value)) {
      return this.createResult(false, 'Value must be an array');
    }

    const length = value.length;
    
    if (length < this.minLength) {
      return this.createResult(false);
    }

    if (this.maxLength && length > this.maxLength) {
      return this.createResult(false);
    }

    return this.createResult(true);
  }
}

export class OneOfValidator extends Validator {
  constructor(allowedValues, message = null) {
    super(message || `Must be one of: ${allowedValues.join(', ')}`);
    this.allowedValues = allowedValues;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    return this.createResult(this.allowedValues.includes(value));
  }
}

/**
 * File validators
 */
export class FileTypeValidator extends Validator {
  constructor(allowedTypes, message = null) {
    super(message || `Allowed file types: ${allowedTypes.join(', ')}`);
    this.allowedTypes = allowedTypes.map(type => type.toLowerCase());
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    if (!value || !value.type) {
      return this.createResult(false, 'No file selected');
    }

    const fileType = value.type.toLowerCase();
    const isAllowed = this.allowedTypes.some(type => 
      fileType.includes(type) || fileType.startsWith(type)
    );

    return this.createResult(isAllowed);
  }
}

export class FileSizeValidator extends Validator {
  constructor(maxSizeInBytes, message = null) {
    super(message || `File size must not exceed ${this.formatFileSize(maxSizeInBytes)}`);
    this.maxSizeInBytes = maxSizeInBytes;
  }

  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    if (!value || typeof value.size !== 'number') {
      return this.createResult(false, 'No file selected');
    }

    return this.createResult(value.size <= this.maxSizeInBytes);
  }
}

/**
 * Async validators
 */
export class UniqueValueValidator extends AsyncValidator {
  constructor(checkFunction, message = 'Value must be unique') {
    super(message);
    this.checkFunction = checkFunction;
  }

  async validateAsync(value, context = {}) {
    try {
      const isUnique = await this.checkFunction(value, context);
      return this.createResult(isUnique);
    } catch (error) {
      return this.createResult(false, 'Error checking uniqueness');
    }
  }
}

export class RemoteValidator extends AsyncValidator {
  constructor(url, method = 'POST', message = 'Validation failed') {
    super(message);
    this.url = url;
    this.method = method;
  }

  async validateAsync(value, context = {}) {
    try {
      const response = await fetch(this.url, {
        method: this.method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ value, context })
      });

      const result = await response.json();
      
      if (result.isValid !== undefined) {
        return this.createResult(result.isValid, result.message);
      }
      
      // Assume valid if no specific response format
      return this.createResult(response.ok);
    } catch (error) {
      return this.createResult(false, 'Validation service unavailable');
    }
  }
}

/**
 * Conditional validators
 */
export class ConditionalValidator extends Validator {
  constructor(condition, validator, message = null) {
    super(message || validator.message);
    this.condition = condition;
    this.validator = validator;
  }

  validate(value, context = {}) {
    if (!this.condition(value, context)) {
      return this.createResult(true); // Skip validation if condition not met
    }

    return this.validator.validate(value, context);
  }
}

/**
 * Cross-field validators
 */
export class EqualsFieldValidator extends Validator {
  constructor(otherField, message = null) {
    super(message || `Must match ${otherField}`);
    this.otherField = otherField;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const { formData = {} } = context;
    const otherValue = formData[this.otherField];
    
    return this.createResult(value === otherValue);
  }
}

export class DifferentFromFieldValidator extends Validator {
  constructor(otherField, message = null) {
    super(message || `Must be different from ${otherField}`);
    this.otherField = otherField;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const { formData = {} } = context;
    const otherValue = formData[this.otherField];
    
    return this.createResult(value !== otherValue);
  }
}
