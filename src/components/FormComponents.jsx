import React from 'react';
import { useForm } from '../hooks/useForm.js';

/**
 * Validated Form Component
 * A form wrapper that handles validation and submission
 */
export const ValidatedForm = ({
  children,
  validationSchema = {},
  initialValues = {},
  onSubmit = () => {},
  onSubmitSuccess,
  onSubmitError,
  validateOnChange = true,
  validateOnBlur = true,
  validateOnSubmit = true,
  debounceMs = 300,
  className = '',
  noValidate = true,
  ...props
}) => {
  const form = useForm({
    initialValues,
    validationSchema,
    validateOnChange,
    validateOnBlur,
    validateOnSubmit,
    debounceMs,
    onSubmit,
    onSubmitSuccess,
    onSubmitError
  });

  // Provide form context to children
  const formContext = {
    ...form,
    getFieldProps: form.getFieldProps,
    getErrorProps: form.getErrorProps,
    hasError: form.hasError,
    getError: form.getError
  };

  return (
    <FormProvider value={formContext}>
      <form
        {...props}
        className={className}
        onSubmit={form.handleSubmit}
        noValidate={noValidate}
      >
        {typeof children === 'function' ? children(formContext) : children}
      </form>
    </FormProvider>
  );
};

/**
 * Form Context for providing form state to child components
 */
const FormContext = React.createContext(null);

export const FormProvider = ({ value, children }) => (
  <FormContext.Provider value={value}>
    {children}
  </FormContext.Provider>
);

export const useFormContext = () => {
  const context = React.useContext(FormContext);
  if (!context) {
    throw new Error('useFormContext must be used within a ValidatedForm or FormProvider');
  }
  return context;
};

/**
 * Field Group Component
 * Wraps a field with label, input, and error message
 */
export const FieldGroup = ({
  name,
  label,
  required = false,
  children,
  className = '',
  labelClassName = '',
  errorClassName = 'error-message',
  description,
  showOptional = false,
  ...props
}) => {
  const form = useFormContext();
  const hasError = form.hasError(name);
  const error = form.getError(name);

  const fieldId = `field-${name}`;
  const errorId = `${name}-error`;
  const descriptionId = description ? `${name}-description` : undefined;

  const groupClasses = [
    'field-group',
    className,
    hasError ? 'has-error' : '',
    required ? 'required' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={groupClasses} {...props}>
      {label && (
        <label htmlFor={fieldId} className={`field-label ${labelClassName}`}>
          {label}
          {required && <span className="required-indicator" aria-label="required">*</span>}
          {!required && showOptional && <span className="optional-indicator">(optional)</span>}
        </label>
      )}
      
      {description && (
        <div id={descriptionId} className="field-description">
          {description}
        </div>
      )}
      
      <div className="field-input">
        {React.cloneElement(children, {
          id: fieldId,
          'aria-describedby': [
            descriptionId,
            hasError ? errorId : null
          ].filter(Boolean).join(' ') || undefined,
          ...children.props
        })}
      </div>
      
      {hasError && (
        <div id={errorId} className={errorClassName} role="alert" aria-live="polite">
          {error}
        </div>
      )}
    </div>
  );
};

/**
 * Error Message Component
 * Displays validation errors with proper accessibility
 */
export const ErrorMessage = ({
  name,
  className = 'error-message',
  children,
  component: Component = 'div',
  ...props
}) => {
  const form = useFormContext();
  const error = form.getError(name);

  if (!error) return null;

  return (
    <Component
      {...props}
      className={className}
      role="alert"
      aria-live="polite"
      id={`${name}-error`}
    >
      {children ? children(error) : error}
    </Component>
  );
};

/**
 * Form Actions Component
 * Common form buttons with loading states
 */
export const FormActions = ({
  children,
  className = 'form-actions',
  submitText = 'Submit',
  resetText = 'Reset',
  showReset = false,
  showSubmit = true,
  submitClassName = 'btn btn-primary',
  resetClassName = 'btn btn-secondary',
  disabled = false,
  ...props
}) => {
  const form = useFormContext();

  return (
    <div className={className} {...props}>
      {showSubmit && (
        <button
          type="submit"
          className={submitClassName}
          disabled={disabled || form.isSubmitting || form.isValidating}
        >
          {form.isSubmitting ? 'Submitting...' : submitText}
        </button>
      )}
      
      {showReset && (
        <button
          type="button"
          className={resetClassName}
          onClick={form.resetForm}
          disabled={disabled || form.isSubmitting}
        >
          {resetText}
        </button>
      )}
      
      {children}
    </div>
  );
};

/**
 * Form Summary Component
 * Shows form-level validation status and errors
 */
export const FormSummary = ({
  className = 'form-summary',
  showValidStatus = false,
  showErrorCount = true,
  showFieldErrors = true,
  validMessage = 'Form is valid',
  errorTitle = 'Please fix the following errors:',
  ...props
}) => {
  const form = useFormContext();
  const errorFields = Object.keys(form.errors).filter(field => form.errors[field]);
  const hasErrors = errorFields.length > 0;

  if (!hasErrors && !showValidStatus) return null;

  return (
    <div 
      className={`${className} ${hasErrors ? 'has-errors' : 'is-valid'}`}
      role="alert"
      aria-live="polite"
      {...props}
    >
      {hasErrors ? (
        <>
          <div className="summary-title">
            {errorTitle}
            {showErrorCount && ` (${errorFields.length})`}
          </div>
          
          {showFieldErrors && (
            <ul className="error-list">
              {errorFields.map(field => (
                <li key={field} className="error-item">
                  <strong>{field}:</strong> {form.errors[field]}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        showValidStatus && (
          <div className="summary-valid">
            {validMessage}
          </div>
        )
      )}
    </div>
  );
};

/**
 * Form Debug Component
 * Shows form state for development/debugging
 */
export const FormDebug = ({
  className = 'form-debug',
  showValues = true,
  showErrors = true,
  showTouched = true,
  showFormState = true,
  ...props
}) => {
  const form = useFormContext();

  if (process.env.NODE_ENV === 'production') {
    return null;
  }

  return (
    <div className={className} {...props}>
      <details>
        <summary>Form Debug Info</summary>
        
        {showFormState && (
          <div className="debug-section">
            <h4>Form State</h4>
            <pre>
              {JSON.stringify({
                isValid: form.isValid,
                isValidating: form.isValidating,
                isSubmitting: form.isSubmitting,
                isDirty: form.isDirty,
                isPristine: form.isPristine,
                isTouched: form.isTouched,
                submitCount: form.submitCount
              }, null, 2)}
            </pre>
          </div>
        )}
        
        {showValues && (
          <div className="debug-section">
            <h4>Values</h4>
            <pre>{JSON.stringify(form.values, null, 2)}</pre>
          </div>
        )}
        
        {showErrors && (
          <div className="debug-section">
            <h4>Errors</h4>
            <pre>{JSON.stringify(form.errors, null, 2)}</pre>
          </div>
        )}
        
        {showTouched && (
          <div className="debug-section">
            <h4>Touched</h4>
            <pre>{JSON.stringify(form.touched, null, 2)}</pre>
          </div>
        )}
      </details>
    </div>
  );
};

/**
 * Conditional Field Component
 * Shows/hides fields based on form values
 */
export const ConditionalField = ({
  condition,
  children,
  fallback = null,
  wrapper: Wrapper = React.Fragment
}) => {
  const form = useFormContext();
  const shouldShow = typeof condition === 'function' 
    ? condition(form.values, form) 
    : Boolean(condition);

  return (
    <Wrapper>
      {shouldShow ? children : fallback}
    </Wrapper>
  );
};

/**
 * Field Array Component
 * For handling dynamic lists of fields
 */
export const FieldArray = ({
  name,
  children,
  initialLength = 1,
  maxLength = 10,
  minLength = 0,
  addText = 'Add Item',
  removeText = 'Remove',
  className = 'field-array'
}) => {
  const form = useFormContext();
  const [items, setItems] = React.useState(
    Array.from({ length: initialLength }, (_, i) => ({ id: i, index: i }))
  );
  const [nextId, setNextId] = React.useState(initialLength);

  const addItem = () => {
    if (items.length < maxLength) {
      const newItem = { id: nextId, index: items.length };
      setItems(prev => [...prev, newItem]);
      setNextId(prev => prev + 1);
    }
  };

  const removeItem = (index) => {
    if (items.length > minLength) {
      setItems(prev => prev.filter((_, i) => i !== index));
      
      // Clean up form values for removed items
      const fieldName = `${name}[${index}]`;
      const newValues = { ...form.values };
      delete newValues[fieldName];
      form.setValues(newValues);
    }
  };

  return (
    <div className={className}>
      {items.map((item, index) => (
        <div key={item.id} className="field-array-item">
          {children({
            index,
            name: `${name}[${index}]`,
            remove: () => removeItem(index),
            canRemove: items.length > minLength
          })}
          
          {items.length > minLength && (
            <button 
              type="button" 
              onClick={() => removeItem(index)}
              className="field-array-remove"
            >
              {removeText}
            </button>
          )}
        </div>
      ))}
      
      {items.length < maxLength && (
        <button 
          type="button" 
          onClick={addItem}
          className="field-array-add"
        >
          {addText}
        </button>
      )}
    </div>
  );
};

/**
 * Form Progress Component
 * Shows validation progress for multi-step forms
 */
export const FormProgress = ({
  steps = [],
  currentStep = 0,
  className = 'form-progress',
  showPercentage = true,
  showStepNames = true
}) => {
  const form = useFormContext();
  
  const completedSteps = steps.filter((step, index) => {
    if (index > currentStep) return false;
    
    // Check if step fields are valid
    return step.fields.every(field => !form.hasError(field));
  }).length;
  
  const percentage = Math.round((completedSteps / steps.length) * 100);

  return (
    <div className={className}>
      {showPercentage && (
        <div className="progress-percentage">
          {percentage}% Complete
        </div>
      )}
      
      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      {showStepNames && (
        <div className="progress-steps">
          {steps.map((step, index) => (
            <div 
              key={index}
              className={`progress-step ${
                index <= currentStep ? 'active' : ''
              } ${
                index < completedSteps ? 'completed' : ''
              }`}
            >
              {step.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
