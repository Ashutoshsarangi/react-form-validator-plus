/**
 * Base Validator class - Foundation for all validation logic
 * Designed to be extended for custom validation rules
 */
export class Validator {
  constructor(message = 'Validation failed') {
    this.message = message;
    this.isRequired = false;
    this._conditions = [];
  }

  /**
   * Main validation method - must be implemented by subclasses
   * @param {any} value - Value to validate
   * @param {Object} context - Additional context (form data, field name, etc.)
   * @returns {ValidationResult} - Result object with isValid and message
   */
  validate(value, context = {}) {
    throw new Error('validate() method must be implemented by subclass');
  }

  /**
   * Set custom error message
   * @param {string} message - Custom error message
   * @returns {Validator} - Returns this for method chaining
   */
  withMessage(message) {
    this.message = message;
    return this;
  }

  /**
   * Mark this validator as required
   * @returns {Validator} - Returns this for method chaining
   */
  required() {
    this.isRequired = true;
    return this;
  }

  /**
   * Add conditional validation
   * @param {Function} condition - Function that returns boolean
   * @returns {Validator} - Returns this for method chaining
   */
  when(condition) {
    this._conditions.push(condition);
    return this;
  }

  /**
   * Check if validation should run based on conditions
   * @param {any} value - Value being validated
   * @param {Object} context - Validation context
   * @returns {boolean} - Whether validation should run
   */
  shouldValidate(value, context) {
    // Always validate if required and value is empty
    if (this.isRequired && this.isEmpty(value)) {
      return true;
    }

    // Skip validation if value is empty and not required
    if (!this.isRequired && this.isEmpty(value)) {
      return false;
    }

    // Check all conditions
    return this._conditions.every(condition => condition(value, context));
  }

  /**
   * Check if value is empty
   * @param {any} value - Value to check
   * @returns {boolean} - Whether value is empty
   */
  isEmpty(value) {
    return value === null || 
           value === undefined || 
           value === '' || 
           (Array.isArray(value) && value.length === 0) ||
           (typeof value === 'object' && Object.keys(value).length === 0);
  }

  /**
   * Create a validation result object
   * @param {boolean} isValid - Whether validation passed
   * @param {string} message - Error message if validation failed
   * @returns {ValidationResult} - Standardized result object
   */
  createResult(isValid, message = null) {
    return {
      isValid,
      message: isValid ? null : (message || this.message),
      validator: this.constructor.name
    };
  }
}

/**
 * Composite Validator - Combines multiple validators
 * Useful for complex validation scenarios
 */
export class CompositeValidator extends Validator {
  constructor(validators = [], mode = 'all') {
    super('Validation failed');
    this.validators = validators;
    this.mode = mode; // 'all' (AND) or 'any' (OR)
  }

  /**
   * Add a validator to the composition
   * @param {Validator} validator - Validator to add
   * @returns {CompositeValidator} - Returns this for method chaining
   */
  add(validator) {
    this.validators.push(validator);
    return this;
  }

  validate(value, context = {}) {
    // CompositeValidator should always run its child validators
    // Don't use this.shouldValidate() which can cause early returns
    
    const results = this.validators
      .filter(validator => validator.shouldValidate(value, context))
      .map(validator => validator.validate(value, context));

    if (this.mode === 'all') {
      // All validators must pass (AND logic)
      const failedResult = results.find(result => !result.isValid);
      if (failedResult) {
        return failedResult;
      }
      return this.createResult(true);
    } else {
      // At least one validator must pass (OR logic)
      const passedResult = results.find(result => result.isValid);
      if (passedResult) {
        return this.createResult(true);
      }
      
      // Return the first error if all failed
      const firstFailure = results.find(result => !result.isValid);
      return firstFailure || this.createResult(false, 'No validators passed');
    }
  }
}

/**
 * Async Validator base class for asynchronous validation
 * Useful for server-side validation, API calls, etc.
 */
export class AsyncValidator extends Validator {
  constructor(message = 'Async validation failed') {
    super(message);
    this.debounceTime = 300; // Default debounce time in ms
  }

  /**
   * Set debounce time for async validation
   * @param {number} time - Debounce time in milliseconds
   * @returns {AsyncValidator} - Returns this for method chaining
   */
  debounce(time) {
    this.debounceTime = time;
    return this;
  }

  /**
   * Async validation method - must be implemented by subclasses
   * @param {any} value - Value to validate
   * @param {Object} context - Additional context
   * @returns {Promise<ValidationResult>} - Promise resolving to validation result
   */
  async validateAsync(value, context = {}) {
    throw new Error('validateAsync() method must be implemented by subclass');
  }

  /**
   * Sync validate method - calls async version
   * @param {any} value - Value to validate
   * @param {Object} context - Additional context
   * @returns {Promise<ValidationResult>} - Promise resolving to validation result
   */
  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return Promise.resolve(this.createResult(true));
    }
    
    return this.validateAsync(value, context);
  }
}

/**
 * Function Validator - Create validators from functions
 * Provides a quick way to create custom validators
 */
export class FunctionValidator extends Validator {
  constructor(validationFn, message = 'Validation failed') {
    super(message);
    this.validationFn = validationFn;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    try {
      const result = this.validationFn(value, context);
      
      // Handle boolean return
      if (typeof result === 'boolean') {
        return this.createResult(result);
      }
      
      // Handle object return with isValid property
      if (typeof result === 'object' && result !== null) {
        return this.createResult(result.isValid, result.message);
      }
      
      // Handle string return (error message)
      if (typeof result === 'string') {
        return this.createResult(false, result);
      }
      
      // Default to valid if nothing else matches
      return this.createResult(true);
    } catch (error) {
      return this.createResult(false, error.message);
    }
  }

  /**
   * Static method to create a function validator
   * @param {Function} fn - Validation function
   * @param {string} message - Error message
   * @returns {FunctionValidator} - New function validator instance
   */
  static create(fn, message) {
    return new FunctionValidator(fn, message);
  }
}

/**
 * Validation Schema - Manages validation for entire forms
 * Provides structure for complex form validation
 */
export class ValidationSchema {
  constructor(schema = {}) {
    this.schema = schema;
    this.errors = {};
    this.isValid = true;
  }

  /**
   * Add field validation to schema
   * @param {string} fieldName - Name of the field
   * @param {Validator|Array<Validator>} validators - Validator(s) for the field
   * @returns {ValidationSchema} - Returns this for method chaining
   */
  field(fieldName, validators) {
    if (!Array.isArray(validators)) {
      validators = [validators];
    }
    this.schema[fieldName] = validators;
    return this;
  }

  /**
   * Validate entire form data against schema
   * @param {Object} formData - Form data to validate
   * @param {Object} context - Additional context
   * @returns {ValidationResult} - Overall validation result
   */
  validate(formData, context = {}) {
    const errors = {};
    let isValid = true;

    for (const [fieldName, validators] of Object.entries(this.schema)) {
      const value = formData[fieldName];
      const fieldContext = { ...context, fieldName, formData };

      for (const validator of validators) {
        const result = validator.validate(value, fieldContext);
        
        if (!result.isValid) {
          errors[fieldName] = result.message;
          isValid = false;
          break; // Stop at first error for this field
        }
      }
    }

    this.errors = errors;
    this.isValid = isValid;

    return {
      isValid,
      errors,
      schema: this
    };
  }

  /**
   * Validate a single field
   * @param {string} fieldName - Field to validate
   * @param {any} value - Value to validate
   * @param {Object} formData - Complete form data
   * @param {Object} context - Additional context
   * @returns {ValidationResult} - Field validation result
   */
  validateField(fieldName, value, formData = {}, context = {}) {
    const validators = this.schema[fieldName] || [];
    const fieldContext = { ...context, fieldName, formData };

    for (const validator of validators) {
      const result = validator.validate(value, fieldContext);
      if (!result.isValid) {
        return result;
      }
    }

    return { isValid: true, message: null };
  }

  /**
   * Get validation errors for a specific field
   * @param {string} fieldName - Field name
   * @returns {string|null} - Error message or null
   */
  getError(fieldName) {
    return this.errors[fieldName] || null;
  }

  /**
   * Check if a specific field has errors
   * @param {string} fieldName - Field name
   * @returns {boolean} - Whether field has errors
   */
  hasError(fieldName) {
    return !!this.errors[fieldName];
  }

  /**
   * Clear errors for specific field or all fields
   * @param {string} fieldName - Field name to clear (optional)
   * @returns {ValidationSchema} - Returns this for method chaining
   */
  clearErrors(fieldName = null) {
    if (fieldName) {
      delete this.errors[fieldName];
    } else {
      this.errors = {};
    }
    return this;
  }
}

/**
 * Validation utilities
 */
export const ValidationUtils = {
  /**
   * Create a validator from a regular expression
   * @param {RegExp} regex - Regular expression
   * @param {string} message - Error message
   * @returns {FunctionValidator} - Regex validator
   */
  regex(regex, message = 'Invalid format') {
    return FunctionValidator.create(
      (value) => regex.test(String(value)),
      message
    );
  },

  /**
   * Create a custom validator from a function
   * @param {Function} fn - Validation function
   * @param {string} message - Error message
   * @returns {FunctionValidator} - Custom validator
   */
  custom(fn, message = 'Validation failed') {
    return FunctionValidator.create(fn, message);
  },

  /**
   * Combine multiple validators with AND logic
   * @param {...Validator} validators - Validators to combine
   * @returns {CompositeValidator} - Combined validator
   */
  all(...validators) {
    return new CompositeValidator(validators, 'all');
  },

  /**
   * Combine multiple validators with OR logic
   * @param {...Validator} validators - Validators to combine
   * @returns {CompositeValidator} - Combined validator
   */
  any(...validators) {
    return new CompositeValidator(validators, 'any');
  }
};
