import React from 'react';
import {
  useForm,
  V,
  ValidatedInput,
  ValidatedTextarea,
  ValidatedSelect,
  ValidatedCheckbox,
  ValidatedForm,
  FieldGroup,
  FormActions,
  ErrorMessage
} from '../../src/index.js';

/**
 * Basic Form Example
 * Demonstrates the core features of the validation library
 */
function BasicExample() {
  const form = useForm({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      age: '',
      country: '',
      bio: '',
      terms: false
    },
    validationSchema: {
      firstName: [V.required(), V.minLength(2, 'First name must be at least 2 characters')],
      lastName: [V.required(), V.minLength(2, 'Last name must be at least 2 characters')],
      email: [V.required(), V.email()],
      age: [V.required(), V.integer('Age must be a whole number'), V.range(13, 120, 'Age must be between 13 and 120')],
      country: [V.required()],
      bio: [V.maxLength(500, 'Bio must be less than 500 characters')],
      terms: [V.custom((value) => value === true, 'You must accept the terms and conditions')]
    },
    onSubmit: async (values) => {
      console.log('Form submitted with values:', values);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('Form submitted successfully!');
    },
    onSubmitError: (error) => {
      console.error('Form submission error:', error);
      alert('There was an error submitting the form. Please try again.');
    }
  });

  const countryOptions = [
    { value: '', label: 'Select a country', disabled: true },
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'UK', label: 'United Kingdom' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'JP', label: 'Japan' }
  ];

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      <h1>Basic Form Validation Example</h1>
      <p>This example demonstrates basic form validation using React Form Validator Plus.</p>

      <form {...form.formProps} style={{ marginTop: '30px' }}>
        {/* Name Fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              First Name *
            </label>
            <ValidatedInput
              {...form.getFieldProps('firstName')}
              placeholder="Enter your first name"
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <ErrorMessage name="firstName" />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Last Name *
            </label>
            <ValidatedInput
              {...form.getFieldProps('lastName')}
              placeholder="Enter your last name"
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <ErrorMessage name="lastName" />
          </div>
        </div>

        {/* Email Field */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Email Address *
          </label>
          <ValidatedInput
            {...form.getFieldProps('email')}
            type="email"
            placeholder="Enter your email address"
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
          />
          <ErrorMessage name="email" />
        </div>

        {/* Age and Country */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Age *
            </label>
            <ValidatedInput
              {...form.getFieldProps('age')}
              type="number"
              placeholder="Enter your age"
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <ErrorMessage name="age" />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Country *
            </label>
            <ValidatedSelect
              {...form.getFieldProps('country')}
              options={countryOptions}
              style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
            <ErrorMessage name="country" />
          </div>
        </div>

        {/* Bio Field */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Bio (Optional)
          </label>
          <ValidatedTextarea
            {...form.getFieldProps('bio')}
            placeholder="Tell us about yourself..."
            rows={4}
            style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', resize: 'vertical' }}
          />
          <ErrorMessage name="bio" />
          <div style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
            {form.values.bio.length}/500 characters
          </div>
        </div>

        {/* Terms Checkbox */}
        <div style={{ marginBottom: '30px' }}>
          <ValidatedCheckbox
            {...form.getFieldProps('terms')}
            label="I accept the terms and conditions *"
            style={{ marginRight: '8px' }}
          />
          <ErrorMessage name="terms" />
        </div>

        {/* Form Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <button
              type="button"
              onClick={form.resetForm}
              style={{
                padding: '10px 20px',
                backgroundColor: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
              disabled={form.isSubmitting}
            >
              Reset Form
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ fontSize: '14px', color: form.isValid ? 'green' : 'red' }}>
              Form is {form.isValid ? 'valid' : 'invalid'}
            </div>
            
            <button
              type="submit"
              style={{
                padding: '10px 20px',
                backgroundColor: form.isValid ? '#007bff' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: form.isValid ? 'pointer' : 'not-allowed'
              }}
              disabled={!form.isValid || form.isSubmitting}
            >
              {form.isSubmitting ? 'Submitting...' : 'Submit Form'}
            </button>
          </div>
        </div>

        {/* Form Debug Info (only in development) */}
        {process.env.NODE_ENV === 'development' && (
          <details style={{ marginTop: '30px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Debug Info</summary>
            <div style={{ marginTop: '10px' }}>
              <h4>Form Values:</h4>
              <pre style={{ backgroundColor: '#fff', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
                {JSON.stringify(form.values, null, 2)}
              </pre>
              
              <h4>Form Errors:</h4>
              <pre style={{ backgroundColor: '#fff', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
                {JSON.stringify(form.errors, null, 2)}
              </pre>
              
              <h4>Form State:</h4>
              <pre style={{ backgroundColor: '#fff', padding: '10px', borderRadius: '4px', overflow: 'auto' }}>
                {JSON.stringify({
                  isValid: form.isValid,
                  isSubmitting: form.isSubmitting,
                  isDirty: form.isDirty,
                  submitCount: form.submitCount
                }, null, 2)}
              </pre>
            </div>
          </details>
        )}
      </form>
    </div>
  );
}

/**
 * Example using ValidatedForm component (alternative approach)
 */
function BasicExampleWithValidatedForm() {
  const validationSchema = {
    username: [V.required(), V.minLength(3), V.regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores')],
    email: [V.requiredEmail()],
    password: [V.required(), V.minLength(8)],
    confirmPassword: [V.required(), V.confirmPassword('password')]
  };

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '20px' }}>
      <h2>ValidatedForm Component Example</h2>
      
      <ValidatedForm
        validationSchema={validationSchema}
        onSubmit={(values) => {
          console.log('ValidatedForm submitted:', values);
          alert('Account created successfully!');
        }}
        style={{ marginTop: '20px' }}
      >
        {(form) => (
          <>
            <FieldGroup name="username" label="Username" required>
              <ValidatedInput
                name="username"
                placeholder="Choose a username"
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </FieldGroup>

            <FieldGroup name="email" label="Email Address" required>
              <ValidatedInput
                name="email"
                type="email"
                placeholder="Enter your email"
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </FieldGroup>

            <FieldGroup name="password" label="Password" required>
              <ValidatedInput
                name="password"
                type="password"
                placeholder="Choose a password"
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </FieldGroup>

            <FieldGroup name="confirmPassword" label="Confirm Password" required>
              <ValidatedInput
                name="confirmPassword"
                type="password"
                placeholder="Confirm your password"
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </FieldGroup>

            <FormActions
              submitText="Create Account"
              showReset
              resetText="Clear Form"
            />
          </>
        )}
      </ValidatedForm>
    </div>
  );
}

export { BasicExample, BasicExampleWithValidatedForm };
