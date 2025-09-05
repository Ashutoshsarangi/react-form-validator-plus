import React, { forwardRef } from 'react';
import { useField } from '../hooks/useValidation.js';

/**
 * Validated Input Component
 * A flexible input component with built-in validation
 */
export const ValidatedInput = forwardRef(({
  name,
  validators = [],
  type = 'text',
  placeholder,
  disabled = false,
  className = '',
  errorClassName = 'error',
  validClassName = 'valid',
  showValidIcon = false,
  showErrorIcon = false,
  debounceMs = 300,
  validateOnChange = true,
  validateOnBlur = true,
  initialValue = '',
  context = {},
  onValidationChange,
  ...props
}, ref) => {
  const field = useField(name, validators, {
    debounceMs,
    validateOnChange,
    validateOnBlur,
    initialValue,
    context
  });

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  // Determine CSS classes
  const inputClasses = [
    className,
    field.showError ? errorClassName : '',
    field.isValid && field.touched && !field.isValidating ? validClassName : '',
    field.isValidating ? 'validating' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="validated-input-wrapper">
      <div className="input-container">
        <input
          {...field.inputProps}
          {...props}
          ref={ref}
          type={type}
          placeholder={placeholder}
          disabled={disabled || field.isValidating}
          className={inputClasses}
        />
        
        {/* Validation icons */}
        {showValidIcon && field.isValid && field.touched && !field.isValidating && (
          <span className="validation-icon valid-icon" aria-hidden="true">
            ✓
          </span>
        )}
        
        {showErrorIcon && field.showError && (
          <span className="validation-icon error-icon" aria-hidden="true">
            ⚠
          </span>
        )}
        
        {/* Loading indicator */}
        {field.isValidating && (
          <span className="validation-icon loading-icon" aria-hidden="true">
            ⟳
          </span>
        )}
      </div>
      
      {/* Error message */}
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
});

ValidatedInput.displayName = 'ValidatedInput';

/**
 * Validated Textarea Component
 */
export const ValidatedTextarea = forwardRef(({
  name,
  validators = [],
  placeholder,
  disabled = false,
  className = '',
  errorClassName = 'error',
  validClassName = 'valid',
  rows = 3,
  cols,
  debounceMs = 300,
  validateOnChange = true,
  validateOnBlur = true,
  initialValue = '',
  context = {},
  onValidationChange,
  ...props
}, ref) => {
  const field = useField(name, validators, {
    debounceMs,
    validateOnChange,
    validateOnBlur,
    initialValue,
    context
  });

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  const textareaClasses = [
    className,
    field.showError ? errorClassName : '',
    field.isValid && field.touched && !field.isValidating ? validClassName : '',
    field.isValidating ? 'validating' : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="validated-textarea-wrapper">
      <textarea
        {...field.inputProps}
        {...props}
        ref={ref}
        placeholder={placeholder}
        disabled={disabled || field.isValidating}
        className={textareaClasses}
        rows={rows}
        cols={cols}
      />
      
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
});

ValidatedTextarea.displayName = 'ValidatedTextarea';

/**
 * Validated Select Component
 */
export const ValidatedSelect = forwardRef(({
  name,
  validators = [],
  options = [],
  placeholder = 'Select an option',
  disabled = false,
  className = '',
  errorClassName = 'error',
  validClassName = 'valid',
  multiple = false,
  validateOnChange = true,
  validateOnBlur = true,
  initialValue = '',
  context = {},
  onValidationChange,
  ...props
}, ref) => {
  const field = useField(name, validators, {
    validateOnChange,
    validateOnBlur,
    initialValue,
    context
  });

  // Handle select change for both single and multiple
  const handleSelectChange = (e) => {
    if (multiple) {
      const selectedValues = Array.from(e.target.selectedOptions, option => option.value);
      field.handleChange(selectedValues);
    } else {
      field.handleChange(e.target.value);
    }
  };

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  const selectClasses = [
    className,
    field.showError ? errorClassName : '',
    field.isValid && field.touched ? validClassName : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="validated-select-wrapper">
      <select
        {...props}
        ref={ref}
        name={name}
        value={field.value}
        onChange={handleSelectChange}
        onBlur={field.handleBlur}
        disabled={disabled}
        className={selectClasses}
        multiple={multiple}
        aria-invalid={!field.isValid}
        aria-describedby={field.hasError ? `${name}-error` : undefined}
      >
        {!multiple && placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        
        {options.map((option) => (
          <option 
            key={option.value} 
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
});

ValidatedSelect.displayName = 'ValidatedSelect';

/**
 * Validated Checkbox Component
 */
export const ValidatedCheckbox = forwardRef(({
  name,
  validators = [],
  label,
  disabled = false,
  className = '',
  errorClassName = 'error',
  validateOnChange = true,
  validateOnBlur = true,
  initialValue = false,
  context = {},
  onValidationChange,
  ...props
}, ref) => {
  const field = useField(name, validators, {
    validateOnChange,
    validateOnBlur,
    initialValue,
    context
  });

  const handleCheckboxChange = (e) => {
    field.handleChange(e.target.checked);
  };

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  const wrapperClasses = [
    'validated-checkbox-wrapper',
    field.showError ? errorClassName : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      <label className="checkbox-label">
        <input
          {...props}
          ref={ref}
          type="checkbox"
          name={name}
          checked={field.value}
          onChange={handleCheckboxChange}
          onBlur={field.handleBlur}
          disabled={disabled}
          className={className}
          aria-invalid={!field.isValid}
          aria-describedby={field.hasError ? `${name}-error` : undefined}
        />
        {label && <span className="checkbox-text">{label}</span>}
      </label>
      
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
});

ValidatedCheckbox.displayName = 'ValidatedCheckbox';

/**
 * Validated Radio Group Component
 */
export const ValidatedRadioGroup = ({
  name,
  validators = [],
  options = [],
  disabled = false,
  className = '',
  errorClassName = 'error',
  validateOnChange = true,
  validateOnBlur = true,
  initialValue = '',
  context = {},
  onValidationChange
}) => {
  const field = useField(name, validators, {
    validateOnChange,
    validateOnBlur,
    initialValue,
    context
  });

  const handleRadioChange = (value) => {
    field.handleChange(value);
  };

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  const wrapperClasses = [
    'validated-radio-group',
    className,
    field.showError ? errorClassName : ''
  ].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {options.map((option) => (
        <label key={option.value} className="radio-label">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={field.value === option.value}
            onChange={() => handleRadioChange(option.value)}
            onBlur={field.handleBlur}
            disabled={disabled || option.disabled}
            aria-invalid={!field.isValid}
          />
          <span className="radio-text">{option.label}</span>
        </label>
      ))}
      
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
};

/**
 * Validated File Input Component
 */
export const ValidatedFileInput = forwardRef(({
  name,
  validators = [],
  accept,
  multiple = false,
  disabled = false,
  className = '',
  errorClassName = 'error',
  validateOnChange = true,
  context = {},
  onValidationChange,
  ...props
}, ref) => {
  const field = useField(name, validators, {
    validateOnChange,
    validateOnBlur: false, // File inputs don't typically validate on blur
    initialValue: null,
    context
  });

  const handleFileChange = (e) => {
    const files = multiple ? Array.from(e.target.files) : e.target.files[0];
    field.handleChange(files);
  };

  // Notify parent of validation changes
  React.useEffect(() => {
    if (onValidationChange) {
      onValidationChange({
        name,
        value: field.value,
        isValid: field.isValid,
        error: field.error,
        touched: field.touched
      });
    }
  }, [field.isValid, field.error, field.touched, field.value, name, onValidationChange]);

  const inputClasses = [
    className,
    field.showError ? errorClassName : ''
  ].filter(Boolean).join(' ');

  return (
    <div className="validated-file-input-wrapper">
      <input
        {...props}
        ref={ref}
        type="file"
        name={name}
        onChange={handleFileChange}
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className={inputClasses}
        aria-invalid={!field.isValid}
        aria-describedby={field.hasError ? `${name}-error` : undefined}
      />
      
      {field.showError && (
        <div {...field.errorProps} className="error-message">
          {field.error}
        </div>
      )}
    </div>
  );
});

ValidatedFileInput.displayName = 'ValidatedFileInput';
