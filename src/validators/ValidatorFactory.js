import {
  RequiredValidator,
  MinLengthValidator,
  MaxLengthValidator,
  LengthValidator,
  NumericValidator,
  IntegerValidator,
  MinValueValidator,
  MaxValueValidator,
  RangeValidator,
  EmailValidator,
  URLValidator,
  PhoneValidator,
  RegexValidator,
  PasswordStrengthValidator,
  PasswordConfirmValidator,
  DateValidator,
  MinDateValidator,
  MaxDateValidator,
  AgeValidator,
  ArrayLengthValidator,
  OneOfValidator,
  FileTypeValidator,
  FileSizeValidator,
  UniqueValueValidator,
  RemoteValidator,
  ConditionalValidator,
  EqualsFieldValidator,
  DifferentFromFieldValidator
} from './BuiltInValidators.js';
import { FunctionValidator, CompositeValidator } from '../core/Validator.js';

/**
 * Validator Factory - Provides a fluent API for creating validators
 * Makes it easy to create and chain validators
 */
export const V = {
  // Basic validators
  required: (message) => new RequiredValidator(message),
  
  // String validators
  minLength: (min, message) => new MinLengthValidator(min, message),
  maxLength: (max, message) => new MaxLengthValidator(max, message),
  length: (min, max, message) => new LengthValidator(min, max, message),
  
  // Numeric validators
  numeric: (message) => new NumericValidator(message),
  integer: (message) => new IntegerValidator(message),
  min: (minValue, message) => new MinValueValidator(minValue, message),
  max: (maxValue, message) => new MaxValueValidator(maxValue, message),
  range: (min, max, message) => new RangeValidator(min, max, message),
  
  // Format validators
  email: (message) => new EmailValidator(message),
  url: (message) => new URLValidator(message),
  phone: (message) => new PhoneValidator(message),
  regex: (pattern, message) => new RegexValidator(pattern, message),
  
  // Password validators
  password: (options) => new PasswordStrengthValidator(options),
  confirmPassword: (passwordField, message) => new PasswordConfirmValidator(passwordField, message),
  
  // Date validators
  date: (message) => new DateValidator(message),
  minDate: (minDate, message) => new MinDateValidator(minDate, message),
  maxDate: (maxDate, message) => new MaxDateValidator(maxDate, message),
  age: (minAge, maxAge, message) => new AgeValidator(minAge, maxAge, message),
  
  // Array/Selection validators
  arrayLength: (min, max, message) => new ArrayLengthValidator(min, max, message),
  oneOf: (values, message) => new OneOfValidator(values, message),
  
  // File validators
  fileType: (types, message) => new FileTypeValidator(types, message),
  fileSize: (maxBytes, message) => new FileSizeValidator(maxBytes, message),
  
  // Async validators
  unique: (checkFn, message) => new UniqueValueValidator(checkFn, message),
  remote: (url, method, message) => new RemoteValidator(url, method, message),
  
  // Cross-field validators
  equals: (field, message) => new EqualsFieldValidator(field, message),
  different: (field, message) => new DifferentFromFieldValidator(field, message),
  
  // Conditional validators
  when: (condition, validator, message) => new ConditionalValidator(condition, validator, message),
  
  // Custom validators
  custom: (fn, message) => FunctionValidator.create(fn, message),
  
  // Composite validators
  all: (...validators) => new CompositeValidator(validators, 'all'),
  any: (...validators) => new CompositeValidator(validators, 'any'),
  
  // Common combinations
  requiredEmail: (message) => new CompositeValidator([
    new RequiredValidator(),
    new EmailValidator(message)
  ], 'all'),
  
  requiredPhone: (message) => new CompositeValidator([
    new RequiredValidator(),
    new PhoneValidator(message)
  ], 'all'),
  
  strongPassword: (options = {}) => new CompositeValidator([
    new RequiredValidator(),
    new PasswordStrengthValidator(options)
  ], 'all'),
  
  // Utility methods
  combine: (...validators) => new CompositeValidator(validators, 'all'),
  
  // File size helpers (returns validator functions)
  fileSizeMB: (maxMB, message) => new FileSizeValidator(maxMB * 1024 * 1024, message),
  fileSizeKB: (maxKB, message) => new FileSizeValidator(maxKB * 1024, message),
  
  // Common regex patterns
  patterns: {
    alphanumeric: /^[a-zA-Z0-9]+$/,
    alphabetic: /^[a-zA-Z]+$/,
    numeric: /^[0-9]+$/,
    username: /^[a-zA-Z0-9_-]{3,20}$/,
    zipCode: /^\d{5}(-\d{4})?$/,
    creditCard: /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/,
    ipAddress: /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
    hexColor: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
    slug: /^[a-z0-9]+(?:-[a-z0-9]+)*$/
  }
};

/**
 * Extended validator factory with common validation combinations
 */
export const Validators = {
  // Basic field types
  text: {
    required: (min = 1, max = 255) => V.combine(
      V.required(),
      V.length(min, max)
    ),
    optional: (min = 0, max = 255) => V.maxLength(max),
    alphanumeric: (min = 1, max = 50) => V.combine(
      V.required(),
      V.length(min, max),
      V.regex(V.patterns.alphanumeric, 'Only letters and numbers allowed')
    )
  },
  
  // Email validations
  email: {
    required: () => V.requiredEmail(),
    optional: () => V.email()
  },
  
  // Password validations
  password: {
    simple: () => V.combine(V.required(), V.minLength(6)),
    medium: () => V.strongPassword({
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false
    }),
    strong: () => V.strongPassword({
      minLength: 12,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true
    })
  },
  
  // Number validations
  number: {
    required: (min, max) => V.combine(
      V.required(),
      V.numeric(),
      ...(min !== undefined ? [V.min(min)] : []),
      ...(max !== undefined ? [V.max(max)] : [])
    ),
    optional: (min, max) => V.combine(
      V.numeric(),
      ...(min !== undefined ? [V.min(min)] : []),
      ...(max !== undefined ? [V.max(max)] : [])
    ),
    integer: (min, max) => V.combine(
      V.required(),
      V.integer(),
      ...(min !== undefined ? [V.min(min)] : []),
      ...(max !== undefined ? [V.max(max)] : [])
    ),
    positive: () => V.combine(V.required(), V.numeric(), V.min(0)),
    percentage: () => V.combine(V.required(), V.numeric(), V.range(0, 100))
  },
  
  // Date validations
  date: {
    required: () => V.combine(V.required(), V.date()),
    optional: () => V.date(),
    future: () => V.combine(
      V.required(),
      V.date(),
      V.minDate(new Date())
    ),
    past: () => V.combine(
      V.required(),
      V.date(),
      V.maxDate(new Date())
    ),
    adult: () => V.combine(
      V.required(),
      V.date(),
      V.age(18)
    )
  },
  
  // File validations
  file: {
    image: (maxSizeMB = 5) => V.combine(
      V.required(),
      V.fileType(['image/jpeg', 'image/png', 'image/gif', 'image/webp']),
      V.fileSizeMB(maxSizeMB)
    ),
    document: (maxSizeMB = 10) => V.combine(
      V.required(),
      V.fileType(['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
      V.fileSizeMB(maxSizeMB)
    ),
    avatar: () => V.combine(
      V.fileType(['image/jpeg', 'image/png']),
      V.fileSizeMB(2, 'Avatar must be less than 2MB')
    )
  },
  
  // Selection validations
  select: {
    required: (options) => V.combine(V.required(), V.oneOf(options)),
    optional: (options) => V.oneOf(options),
    multiple: (min = 1, max) => V.combine(
      V.required(),
      V.arrayLength(min, max)
    )
  },
  
  // Contact information
  contact: {
    phone: () => V.combine(V.required(), V.phone()),
    optionalPhone: () => V.phone(),
    zipCode: () => V.combine(
      V.required(),
      V.regex(V.patterns.zipCode, 'Invalid ZIP code format')
    )
  },
  
  // Business logic validations
  business: {
    username: () => V.combine(
      V.required(),
      V.length(3, 20),
      V.regex(V.patterns.username, 'Username can only contain letters, numbers, hyphens, and underscores')
    ),
    creditCard: () => V.combine(
      V.required(),
      V.regex(V.patterns.creditCard, 'Invalid credit card format')
    ),
    slug: () => V.combine(
      V.required(),
      V.regex(V.patterns.slug, 'Slug can only contain lowercase letters, numbers, and hyphens')
    )
  }
};

/**
 * Schema builder for form validation
 */
export class SchemaBuilder {
  constructor() {
    this.fields = {};
  }

  field(name, ...validators) {
    this.fields[name] = validators;
    return this;
  }

  text(name, required = true, min = 1, max = 255) {
    return this.field(name, required ? Validators.text.required(min, max) : Validators.text.optional(min, max));
  }

  email(name, required = true) {
    return this.field(name, required ? Validators.email.required() : Validators.email.optional());
  }

  password(name, strength = 'medium') {
    return this.field(name, Validators.password[strength]());
  }

  confirmPassword(name, passwordField = 'password') {
    return this.field(name, V.combine(V.required(), V.confirmPassword(passwordField)));
  }

  number(name, required = true, min, max) {
    return this.field(name, required ? Validators.number.required(min, max) : Validators.number.optional(min, max));
  }

  date(name, required = true) {
    return this.field(name, required ? Validators.date.required() : Validators.date.optional());
  }

  select(name, options, required = true) {
    return this.field(name, required ? Validators.select.required(options) : Validators.select.optional(options));
  }

  file(name, type = 'image', maxSizeMB = 5) {
    return this.field(name, Validators.file[type](maxSizeMB));
  }

  custom(name, validator) {
    return this.field(name, validator);
  }

  build() {
    return this.fields;
  }
}

// Export factory instance for convenience
export const validator = V;
export const schema = () => new SchemaBuilder();
