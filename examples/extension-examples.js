// Extension Examples for React Form Validator Plus
// This file demonstrates various ways to extend the validation library

import { 
  Validator, 
  AsyncValidator, 
  FunctionValidator,
  V,
  useForm,
  useField,
  ValidatedInput,
  ValidatedForm
} from '../src/index.js';

// ============================================================================
// 1. Creating Custom Validators by Extending Base Classes
// ============================================================================

/**
 * Custom Credit Card Validator
 * Validates credit card numbers using Luhn algorithm
 */
class CreditCardValidator extends Validator {
  constructor(message = 'Invalid credit card number') {
    super(message);
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const creditCardNumber = String(value).replace(/\s+/g, '');
    
    // Basic format check
    if (!/^\d{13,19}$/.test(creditCardNumber)) {
      return this.createResult(false, 'Credit card must be 13-19 digits');
    }

    // Luhn algorithm
    const isValid = this.luhnCheck(creditCardNumber);
    return this.createResult(isValid);
  }

  luhnCheck(cardNumber) {
    let sum = 0;
    let alternate = false;
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber.charAt(i), 10);
      
      if (alternate) {
        digit *= 2;
        if (digit > 9) {
          digit = (digit % 10) + 1;
        }
      }
      
      sum += digit;
      alternate = !alternate;
    }
    
    return sum % 10 === 0;
  }
}

/**
 * Social Security Number Validator
 * Validates US SSN format
 */
class SSNValidator extends Validator {
  constructor(message = 'Invalid Social Security Number format') {
    super(message);
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const ssn = String(value).replace(/\D/g, '');
    
    // Check length
    if (ssn.length !== 9) {
      return this.createResult(false, 'SSN must be 9 digits');
    }

    // Check for invalid patterns
    const invalidPatterns = [
      '000', '666', // First 3 digits
      '00', // Middle 2 digits
      '0000' // Last 4 digits
    ];

    const first3 = ssn.substring(0, 3);
    const middle2 = ssn.substring(3, 5);
    const last4 = ssn.substring(5, 9);

    if (first3 === '000' || first3 === '666' || first3.startsWith('9')) {
      return this.createResult(false, 'Invalid SSN format');
    }

    if (middle2 === '00' || last4 === '0000') {
      return this.createResult(false, 'Invalid SSN format');
    }

    return this.createResult(true);
  }
}

/**
 * Business Logic Validator
 * Custom validator for business-specific rules
 */
class BusinessHoursValidator extends Validator {
  constructor(businessHours = { start: 9, end: 17 }, message = 'Outside business hours') {
    super(message);
    this.businessHours = businessHours;
  }

  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }

    const time = new Date(`1970-01-01T${value}:00`);
    const hour = time.getHours();

    const isWithinHours = hour >= this.businessHours.start && hour < this.businessHours.end;
    
    if (!isWithinHours) {
      return this.createResult(false, 
        `Time must be between ${this.businessHours.start}:00 and ${this.businessHours.end}:00`
      );
    }

    return this.createResult(true);
  }
}

// ============================================================================
// 2. Creating Async Validators for Server-Side Validation
// ============================================================================

/**
 * Username Availability Validator
 * Checks if username is available on the server
 */
class UsernameAvailabilityValidator extends AsyncValidator {
  constructor(apiEndpoint, message = 'Username is not available') {
    super(message);
    this.apiEndpoint = apiEndpoint;
  }

  async validateAsync(value, context = {}) {
    try {
      const response = await fetch(`${this.apiEndpoint}?username=${encodeURIComponent(value)}`, {
        method: 'GET',
        signal: context.signal // Support for cancellation
      });

      const result = await response.json();
      
      return this.createResult(result.available, 
        result.available ? null : 'Username is already taken'
      );
    } catch (error) {
      if (error.name === 'AbortError') {
        throw error; // Re-throw abort errors
      }
      
      return this.createResult(false, 'Unable to check username availability');
    }
  }
}

/**
 * Email Domain Validator
 * Validates email domain against allowed/blocked lists
 */
class EmailDomainValidator extends AsyncValidator {
  constructor(options = {}) {
    super(options.message || 'Email domain not allowed');
    this.allowedDomains = options.allowedDomains || [];
    this.blockedDomains = options.blockedDomains || [];
    this.checkMX = options.checkMX || false;
    this.apiKey = options.apiKey;
  }

  async validateAsync(value, context = {}) {
    const email = String(value);
    const domain = email.split('@')[1]?.toLowerCase();

    if (!domain) {
      return this.createResult(false, 'Invalid email format');
    }

    // Check against allowed domains
    if (this.allowedDomains.length > 0 && !this.allowedDomains.includes(domain)) {
      return this.createResult(false, `Email must be from: ${this.allowedDomains.join(', ')}`);
    }

    // Check against blocked domains
    if (this.blockedDomains.includes(domain)) {
      return this.createResult(false, 'Email domain is not allowed');
    }

    // Optional MX record check
    if (this.checkMX && this.apiKey) {
      try {
        const response = await fetch(`https://api.email-validator.net/api/verify?EmailAddress=${email}&APIKey=${this.apiKey}`);
        const result = await response.json();
        
        if (!result.is_valid_format || !result.mx_found) {
          return this.createResult(false, 'Invalid email domain');
        }
      } catch (error) {
        // Don't fail validation if external service is down
        console.warn('Email validation service unavailable:', error);
      }
    }

    return this.createResult(true);
  }
}

// ============================================================================
// 3. Custom Validation Logic with Function Validators
// ============================================================================

/**
 * Password Complexity Validator
 * More advanced password validation with scoring
 */
const createPasswordComplexityValidator = (minScore = 60) => {
  return FunctionValidator.create((password) => {
    const score = calculatePasswordScore(password);
    
    if (score < minScore) {
      return {
        isValid: false,
        message: `Password strength: ${getPasswordStrength(score)}. Minimum required: ${getPasswordStrength(minScore)}`
      };
    }
    
    return true;
  }, 'Password does not meet complexity requirements');
};

function calculatePasswordScore(password) {
  let score = 0;
  
  // Length bonus
  score += Math.min(password.length * 4, 25);
  
  // Character variety bonus
  if (/[a-z]/.test(password)) score += 5;
  if (/[A-Z]/.test(password)) score += 5;
  if (/[0-9]/.test(password)) score += 5;
  if (/[^A-Za-z0-9]/.test(password)) score += 10;
  
  // Pattern penalties
  if (/(.)\1{2,}/.test(password)) score -= 10; // Repeating characters
  if (/123|abc|qwe/i.test(password)) score -= 10; // Common sequences
  
  // Common passwords penalty
  const commonPasswords = ['password', '123456', 'qwerty', 'admin'];
  if (commonPasswords.some(common => password.toLowerCase().includes(common))) {
    score -= 20;
  }
  
  return Math.max(0, Math.min(100, score));
}

function getPasswordStrength(score) {
  if (score < 30) return 'Very Weak';
  if (score < 50) return 'Weak';
  if (score < 70) return 'Fair';
  if (score < 90) return 'Good';
  return 'Excellent';
}

/**
 * Cross-Field Validation
 * Validates that end date is after start date
 */
const createDateRangeValidator = (startDateField) => {
  return FunctionValidator.create((endDate, context) => {
    const startDate = context.formData?.[startDateField];
    
    if (!startDate || !endDate) {
      return true; // Let required validators handle empty values
    }
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (end <= start) {
      return 'End date must be after start date';
    }
    
    return true;
  }, 'Invalid date range');
};

/**
 * File Content Validator
 * Validates file content (e.g., CSV structure)
 */
const createCSVValidator = (requiredColumns = []) => {
  return FunctionValidator.create(async (file) => {
    if (!file || file.type !== 'text/csv') {
      return 'Please select a CSV file';
    }
    
    try {
      const text = await file.text();
      const lines = text.split('\n');
      
      if (lines.length < 2) {
        return 'CSV file must contain at least a header and one data row';
      }
      
      const headers = lines[0].split(',').map(h => h.trim());
      
      for (const required of requiredColumns) {
        if (!headers.includes(required)) {
          return `CSV must contain column: ${required}`;
        }
      }
      
      return true;
    } catch (error) {
      return 'Unable to read CSV file';
    }
  }, 'Invalid CSV file');
};

// ============================================================================
// 4. Custom React Components with Validation
// ============================================================================

/**
 * Custom Address Input Component
 * Combines multiple fields with address validation
 */
const AddressInput = ({ name, validators = [], onValidationChange, ...props }) => {
  const streetField = useField(`${name}.street`, validators.street || []);
  const cityField = useField(`${name}.city`, validators.city || []);
  const stateField = useField(`${name}.state`, validators.state || []);
  const zipField = useField(`${name}.zip`, validators.zip || []);

  // Custom address validation
  React.useEffect(() => {
    const isValid = streetField.isValid && cityField.isValid && 
                   stateField.isValid && zipField.isValid;
    
    const address = {
      street: streetField.value,
      city: cityField.value,
      state: stateField.value,
      zip: zipField.value
    };

    if (onValidationChange) {
      onValidationChange({
        name,
        value: address,
        isValid,
        error: !isValid ? 'Please complete all address fields' : null
      });
    }
  }, [streetField, cityField, stateField, zipField, name, onValidationChange]);

  return (
    <div className="address-input">
      <div className="address-row">
        <ValidatedInput
          {...streetField.inputProps}
          placeholder="Street Address"
          className="address-street"
        />
      </div>
      
      <div className="address-row">
        <ValidatedInput
          {...cityField.inputProps}
          placeholder="City"
          className="address-city"
        />
        
        <ValidatedInput
          {...stateField.inputProps}
          placeholder="State"
          className="address-state"
        />
        
        <ValidatedInput
          {...zipField.inputProps}
          placeholder="ZIP Code"
          className="address-zip"
        />
      </div>
      
      {/* Show errors */}
      {streetField.showError && <div className="error">{streetField.error}</div>}
      {cityField.showError && <div className="error">{cityField.error}</div>}
      {stateField.showError && <div className="error">{stateField.error}</div>}
      {zipField.showError && <div className="error">{zipField.error}</div>}
    </div>
  );
};

/**
 * Custom Phone Input with Country Code
 */
const PhoneInput = ({ name, validators = [], ...props }) => {
  const [country, setCountry] = React.useState('US');
  
  const phoneValidator = React.useMemo(() => {
    return FunctionValidator.create((phone) => {
      const phonePatterns = {
        US: /^\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}$/,
        UK: /^\+?44[-.\s]?[0-9]{4}[-.\s]?[0-9]{6}$/,
        CA: /^\+?1?[-.\s]?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}$/
      };
      
      const pattern = phonePatterns[country];
      if (!pattern) return 'Unsupported country code';
      
      return pattern.test(phone) || `Invalid ${country} phone number format`;
    });
  }, [country]);

  const field = useField(name, [phoneValidator, ...validators]);

  return (
    <div className="phone-input">
      <select value={country} onChange={(e) => setCountry(e.target.value)}>
        <option value="US">🇺🇸 +1</option>
        <option value="UK">🇬🇧 +44</option>
        <option value="CA">🇨🇦 +1</option>
      </select>
      
      <ValidatedInput
        {...field}
        {...props}
        placeholder="Phone number"
      />
    </div>
  );
};

// ============================================================================
// 5. Usage Examples
// ============================================================================

/**
 * Example: User Registration Form with Custom Validators
 */
const UserRegistrationForm = () => {
  const form = useForm({
    initialValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      ssn: '',
      creditCard: '',
      businessHours: ''
    },
    validationSchema: {
      username: [
        V.required(),
        V.minLength(3),
        V.regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
        new UsernameAvailabilityValidator('/api/check-username')
      ],
      email: [
        V.required(),
        V.email(),
        new EmailDomainValidator({
          blockedDomains: ['tempmail.com', '10minutemail.com'],
          checkMX: true,
          apiKey: 'your-api-key'
        })
      ],
      password: [
        V.required(),
        createPasswordComplexityValidator(70)
      ],
      confirmPassword: [
        V.required(),
        V.confirmPassword('password')
      ],
      ssn: [
        V.required(),
        new SSNValidator()
      ],
      creditCard: [
        V.required(),
        new CreditCardValidator()
      ],
      businessHours: [
        new BusinessHoursValidator({ start: 8, end: 18 })
      ]
    },
    onSubmit: async (values) => {
      // Submit form data
      console.log('Submitting:', values);
    }
  });

  return (
    <ValidatedForm {...form.formProps}>
      <div>
        <label>Username:</label>
        <ValidatedInput {...form.getFieldProps('username')} />
        {form.hasError('username') && (
          <div className="error">{form.getError('username')}</div>
        )}
      </div>

      <div>
        <label>Email:</label>
        <ValidatedInput {...form.getFieldProps('email')} type="email" />
        {form.hasError('email') && (
          <div className="error">{form.getError('email')}</div>
        )}
      </div>

      <div>
        <label>Password:</label>
        <ValidatedInput {...form.getFieldProps('password')} type="password" />
        {form.hasError('password') && (
          <div className="error">{form.getError('password')}</div>
        )}
      </div>

      <div>
        <label>Confirm Password:</label>
        <ValidatedInput {...form.getFieldProps('confirmPassword')} type="password" />
        {form.hasError('confirmPassword') && (
          <div className="error">{form.getError('confirmPassword')}</div>
        )}
      </div>

      <div>
        <label>SSN:</label>
        <ValidatedInput {...form.getFieldProps('ssn')} placeholder="XXX-XX-XXXX" />
        {form.hasError('ssn') && (
          <div className="error">{form.getError('ssn')}</div>
        )}
      </div>

      <div>
        <label>Credit Card:</label>
        <ValidatedInput {...form.getFieldProps('creditCard')} placeholder="XXXX XXXX XXXX XXXX" />
        {form.hasError('creditCard') && (
          <div className="error">{form.getError('creditCard')}</div>
        )}
      </div>

      <button type="submit" disabled={form.isSubmitting}>
        {form.isSubmitting ? 'Registering...' : 'Register'}
      </button>
    </ValidatedForm>
  );
};

// Export all custom validators and components for use
export {
  CreditCardValidator,
  SSNValidator,
  BusinessHoursValidator,
  UsernameAvailabilityValidator,
  EmailDomainValidator,
  createPasswordComplexityValidator,
  createDateRangeValidator,
  createCSVValidator,
  AddressInput,
  PhoneInput,
  UserRegistrationForm
};
