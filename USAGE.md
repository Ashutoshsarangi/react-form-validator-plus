# Quick Usage Guide

## Installation and Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Build the library:**
   ```bash
   npm run build
   ```

3. **Test the library:**
   ```bash
   npm test:run
   ```

4. **Development mode (watch for changes):**
   ```bash
   npm run dev
   ```

## Publishing to NPM

1. **Update package.json** with your information:
   - Update `author` field
   - Update repository URLs
   - Update `name` if needed

2. **Build the library:**
   ```bash
   npm run build
   ```

3. **Login to NPM:**
   ```bash
   npm login
   ```

4. **Publish:**
   ```bash
   npm publish
   ```

## Quick Examples

### Basic Form Validation
```jsx
import React from 'react';
import { useForm, V, ValidatedInput } from 'react-form-validator-plus';

function ContactForm() {
  const form = useForm({
    initialValues: { name: '', email: '' },
    validationSchema: {
      name: [V.required(), V.minLength(2)],
      email: [V.requiredEmail()]
    },
    onSubmit: (values) => console.log(values)
  });

  return (
    <form {...form.formProps}>
      <ValidatedInput {...form.getFieldProps('name')} placeholder="Name" />
      {form.hasError('name') && <div>{form.getError('name')}</div>}
      
      <ValidatedInput {...form.getFieldProps('email')} placeholder="Email" />
      {form.hasError('email') && <div>{form.getError('email')}</div>}
      
      <button type="submit" disabled={!form.isValid}>Submit</button>
    </form>
  );
}
```

### Using ValidatedForm Component
```jsx
import { ValidatedForm, FieldGroup, ValidatedInput, V } from 'react-form-validator-plus';

function UserForm() {
  return (
    <ValidatedForm
      validationSchema={{
        username: [V.required(), V.minLength(3)],
        password: [V.strongPassword()]
      }}
      onSubmit={(values) => console.log(values)}
    >
      <FieldGroup name="username" label="Username" required>
        <ValidatedInput name="username" />
      </FieldGroup>
      
      <FieldGroup name="password" label="Password" required>
        <ValidatedInput name="password" type="password" />
      </FieldGroup>
      
      <button type="submit">Create Account</button>
    </ValidatedForm>
  );
}
```

### Custom Validator Extension
```javascript
import { Validator, V } from 'react-form-validator-plus';

// Method 1: Function validator (quick)
const isEven = V.custom(
  (value) => parseInt(value) % 2 === 0,
  'Number must be even'
);

// Method 2: Class validator (full control)
class CreditCardValidator extends Validator {
  validate(value, context = {}) {
    if (!this.shouldValidate(value, context)) {
      return this.createResult(true);
    }
    
    // Luhn algorithm validation
    const isValid = this.luhnCheck(value);
    return this.createResult(isValid);
  }
  
  luhnCheck(cardNumber) {
    // Implementation details...
    return true; // Simplified
  }
}

// Usage
const form = useForm({
  validationSchema: {
    favoriteNumber: [V.required(), isEven],
    creditCard: [V.required(), new CreditCardValidator()]
  }
});
```

### Async Validation
```javascript
import { AsyncValidator } from 'react-form-validator-plus';

class UsernameValidator extends AsyncValidator {
  constructor() {
    super('Username not available');
    this.debounce(500); // Wait 500ms before validating
  }

  async validateAsync(value, context = {}) {
    const response = await fetch(`/api/check-username?name=${value}`);
    const result = await response.json();
    
    return this.createResult(result.available);
  }
}

// Usage
const validationSchema = {
  username: [
    V.required(),
    V.minLength(3),
    new UsernameValidator()
  ]
};
```

## Available Validators

### String Validators
- `V.required()` - Required field
- `V.minLength(n)` - Minimum length
- `V.maxLength(n)` - Maximum length
- `V.length(min, max)` - Length range
- `V.regex(pattern, message)` - Regex pattern

### Numeric Validators
- `V.numeric()` - Must be a number
- `V.integer()` - Must be an integer
- `V.min(n)` - Minimum value
- `V.max(n)` - Maximum value
- `V.range(min, max)` - Value range

### Format Validators
- `V.email()` - Email format
- `V.url()` - URL format
- `V.phone()` - Phone number format

### Password Validators
- `V.password(options)` - Password strength
- `V.confirmPassword(field)` - Password confirmation

### Date Validators
- `V.date()` - Valid date
- `V.minDate(date)` - Date after minimum
- `V.maxDate(date)` - Date before maximum
- `V.age(min, max)` - Age validation

### File Validators
- `V.fileType(types)` - File type validation
- `V.fileSize(bytes)` - File size validation
- `V.fileSizeMB(mb)` - File size in MB

### Composite Validators
- `V.all(...validators)` - All must pass (AND)
- `V.any(...validators)` - Any must pass (OR)
- `V.requiredEmail()` - Required + Email
- `V.strongPassword()` - Required + Strong password

## React Components

### Input Components
- `<ValidatedInput>` - Text input with validation
- `<ValidatedTextarea>` - Textarea with validation
- `<ValidatedSelect>` - Select dropdown with validation
- `<ValidatedCheckbox>` - Checkbox with validation
- `<ValidatedRadioGroup>` - Radio group with validation
- `<ValidatedFileInput>` - File input with validation

### Form Components
- `<ValidatedForm>` - Form wrapper with validation
- `<FieldGroup>` - Field with label and error display
- `<ErrorMessage>` - Error message component
- `<FormActions>` - Form buttons (submit, reset)

## Extension Patterns

### 1. Function Validators
```javascript
const customValidator = V.custom((value, context) => {
  // Your validation logic
  return value.length > 5;
}, 'Custom error message');
```

### 2. Class Validators
```javascript
class MyValidator extends Validator {
  validate(value, context) {
    // Your validation logic
    return this.createResult(isValid, message);
  }
}
```

### 3. Async Validators
```javascript
class MyAsyncValidator extends AsyncValidator {
  async validateAsync(value, context) {
    // Async validation logic
    const result = await apiCall(value);
    return this.createResult(result.valid, result.message);
  }
}
```

### 4. Composite Validators
```javascript
const strongEmail = () => V.all(
  V.required(),
  V.email(),
  V.custom(email => !email.includes('temp'), 'No temporary emails')
);
```

## Best Practices

1. **Use debouncing** for real-time validation to avoid excessive API calls
2. **Combine validators** using `V.all()` and `V.any()` for complex rules
3. **Extend base classes** for reusable custom validators
4. **Use TypeScript** for better development experience
5. **Test your validators** independently before using in forms
6. **Handle async validation** with proper loading states
7. **Provide clear error messages** for better user experience

## Architecture Overview

```
react-form-validator-plus/
├── src/
│   ├── core/           # Base validation classes
│   ├── validators/     # Built-in validators
│   ├── hooks/          # React hooks
│   ├── components/     # React components
│   └── index.js        # Main exports
├── examples/           # Usage examples
└── types/              # TypeScript declarations
```

The library is built with extensibility in mind - you can easily create custom validators for any use case while leveraging the built-in functionality for common scenarios.
