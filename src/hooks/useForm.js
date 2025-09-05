import { useState, useCallback, useRef, useEffect } from 'react';
import { ValidationSchema } from '../core/Validator.js';

/**
 * Comprehensive form management hook with validation
 * @param {Object} options - Configuration options
 * @returns {Object} - Form state and methods
 */
export const useForm = (options = {}) => {
  const {
    initialValues = {},
    validationSchema = {},
    validateOnChange = true,
    validateOnBlur = true,
    validateOnSubmit = true,
    debounceMs = 300,
    onSubmit = () => {},
    onSubmitSuccess = () => {},
    onSubmitError = () => {}
  } = options;

  // Form state
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isValidating, setIsValidating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);
  const [isValid, setIsValid] = useState(true);

  // Refs for debouncing and cleanup
  const debounceRefs = useRef({});
  const schema = useRef(new ValidationSchema(validationSchema));

  /**
   * Update validation schema
   */
  const updateSchema = useCallback((newSchema) => {
    schema.current = new ValidationSchema(newSchema);
  }, []);

  /**
   * Validate a single field
   */
  const validateField = useCallback(async (fieldName, value = values[fieldName]) => {
    const fieldValidators = validationSchema[fieldName];
    if (!fieldValidators || fieldValidators.length === 0) {
      return { isValid: true, error: null };
    }

    try {
      const context = { fieldName, formData: values };
      
      // Handle both single validator and array of validators
      const validators = Array.isArray(fieldValidators) ? fieldValidators : [fieldValidators];
      
      for (const validator of validators) {
        const result = await validator.validate(value, context);
        if (!result.isValid) {
          return { isValid: false, error: result.message };
        }
      }
      
      return { isValid: true, error: null };
    } catch (err) {
      return { isValid: false, error: err.message || 'Validation error' };
    }
  }, [values, validationSchema]);

  /**
   * Validate all fields
   */
  const validateForm = useCallback(async (valuesToValidate = values) => {
    setIsValidating(true);
    
    try {
      const result = schema.current.validate(valuesToValidate);
      
      // Handle async validations if any
      if (result.isValid) {
        // Check for async validators
        const asyncValidations = [];
        
        for (const [fieldName, fieldValidators] of Object.entries(validationSchema)) {
          const validators = Array.isArray(fieldValidators) ? fieldValidators : [fieldValidators];
          
          for (const validator of validators) {
            if (validator.validateAsync) {
              asyncValidations.push(
                validator.validate(valuesToValidate[fieldName], {
                  fieldName,
                  formData: valuesToValidate
                }).then(asyncResult => ({
                  fieldName,
                  result: asyncResult
                }))
              );
            }
          }
        }
        
        if (asyncValidations.length > 0) {
          const asyncResults = await Promise.all(asyncValidations);
          const asyncErrors = {};
          
          for (const { fieldName, result } of asyncResults) {
            if (!result.isValid) {
              asyncErrors[fieldName] = result.message;
            }
          }
          
          if (Object.keys(asyncErrors).length > 0) {
            setErrors(prev => ({ ...prev, ...asyncErrors }));
            setIsValid(false);
            setIsValidating(false);
            return { isValid: false, errors: { ...result.errors, ...asyncErrors } };
          }
        }
      }
      
      setErrors(result.errors);
      setIsValid(result.isValid);
      setIsValidating(false);
      
      return result;
    } catch (err) {
      setIsValidating(false);
      throw err;
    }
  }, [values, validationSchema]);

  /**
   * Debounced field validation
   */
  const debouncedValidateField = useCallback((fieldName, value) => {
    if (debounceRefs.current[fieldName]) {
      clearTimeout(debounceRefs.current[fieldName]);
    }

    debounceRefs.current[fieldName] = setTimeout(async () => {
      const result = await validateField(fieldName, value);
      
      setErrors(prev => ({
        ...prev,
        [fieldName]: result.error
      }));
    }, debounceMs);
  }, [validateField, debounceMs]);

  /**
   * Set field value
   */
  const setFieldValue = useCallback((fieldName, value) => {
    setValues(prev => ({
      ...prev,
      [fieldName]: value
    }));

    // Mark field as dirty
    if (validateOnChange) {
      if (debounceMs > 0) {
        debouncedValidateField(fieldName, value);
      } else {
        validateField(fieldName, value).then(result => {
          setErrors(prev => ({
            ...prev,
            [fieldName]: result.error
          }));
        });
      }
    }
  }, [validateOnChange, debouncedValidateField, validateField, debounceMs]);

  /**
   * Set field error
   */
  const setFieldError = useCallback((fieldName, error) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: error
    }));
  }, []);

  /**
   * Set field touched
   */
  const setFieldTouched = useCallback((fieldName, isTouched = true) => {
    setTouched(prev => ({
      ...prev,
      [fieldName]: isTouched
    }));

    // Validate on blur if enabled
    if (isTouched && validateOnBlur) {
      validateField(fieldName).then(result => {
        setErrors(prev => ({
          ...prev,
          [fieldName]: result.error
        }));
      });
    }
  }, [validateOnBlur, validateField]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(async (e) => {
    if (e) {
      e.preventDefault();
    }

    setSubmitCount(prev => prev + 1);
    setIsSubmitting(true);

    try {
      // Mark all fields as touched
      const allFieldNames = Object.keys(validationSchema);
      const touchedState = {};
      allFieldNames.forEach(name => {
        touchedState[name] = true;
      });
      setTouched(prev => ({ ...prev, ...touchedState }));

      // Validate form if enabled
      if (validateOnSubmit) {
        const validationResult = await validateForm(values);
        
        if (!validationResult.isValid) {
          setIsSubmitting(false);
          return validationResult;
        }
      }

      // Call onSubmit handler
      const result = await onSubmit(values, {
        setFieldValue,
        setFieldError,
        setErrors,
        validateField,
        validateForm
      });

      setIsSubmitting(false);
      
      if (onSubmitSuccess) {
        onSubmitSuccess(result, values);
      }

      return result;
    } catch (error) {
      setIsSubmitting(false);
      
      if (onSubmitError) {
        onSubmitError(error, values);
      }
      
      throw error;
    }
  }, [
    values,
    validationSchema,
    validateOnSubmit,
    validateForm,
    onSubmit,
    onSubmitSuccess,
    onSubmitError,
    setFieldValue,
    setFieldError,
    validateField
  ]);

  /**
   * Reset form to initial values
   */
  const resetForm = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsValidating(false);
    setIsSubmitting(false);
    setSubmitCount(0);
    setIsValid(true);

    // Clear all debounce timeouts
    Object.values(debounceRefs.current).forEach(timeout => {
      if (timeout) clearTimeout(timeout);
    });
    debounceRefs.current = {};
  }, [initialValues]);

  /**
   * Get field props for easy integration with inputs
   */
  const getFieldProps = useCallback((fieldName) => {
    return {
      name: fieldName,
      value: values[fieldName] || '',
      onChange: (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFieldValue(fieldName, value);
      },
      onBlur: () => setFieldTouched(fieldName, true),
      'aria-invalid': !!errors[fieldName],
      'aria-describedby': errors[fieldName] ? `${fieldName}-error` : undefined
    };
  }, [values, errors, setFieldValue, setFieldTouched]);

  /**
   * Get error props for error display
   */
  const getErrorProps = useCallback((fieldName) => {
    return {
      id: `${fieldName}-error`,
      role: 'alert',
      'aria-live': 'polite'
    };
  }, []);

  /**
   * Check if field has error
   */
  const hasError = useCallback((fieldName) => {
    return !!(touched[fieldName] && errors[fieldName]);
  }, [touched, errors]);

  /**
   * Get field error message
   */
  const getError = useCallback((fieldName) => {
    return hasError(fieldName) ? errors[fieldName] : null;
  }, [hasError, errors]);

  /**
   * Check if form is dirty (any field has been modified)
   */
  const isDirty = Object.keys(values).some(key => values[key] !== initialValues[key]);

  /**
   * Check if form is pristine (no fields have been modified)
   */
  const isPristine = !isDirty;

  /**
   * Check if any field has been touched
   */
  const isTouched = Object.keys(touched).some(key => touched[key]);

  // Cleanup debounce timeouts on unmount
  useEffect(() => {
    return () => {
      Object.values(debounceRefs.current).forEach(timeout => {
        if (timeout) clearTimeout(timeout);
      });
    };
  }, []);

  return {
    // Form state
    values,
    errors,
    touched,
    isValid,
    isValidating,
    isSubmitting,
    submitCount,
    isDirty,
    isPristine,
    isTouched,

    // Field methods
    setFieldValue,
    setFieldError,
    setFieldTouched,
    getFieldProps,
    getErrorProps,
    hasError,
    getError,

    // Form methods
    validateField,
    validateForm,
    handleSubmit,
    resetForm,
    updateSchema,

    // Convenience methods
    setValues,
    setErrors,
    setTouched,

    // Form props for easy integration
    formProps: {
      onSubmit: handleSubmit
    }
  };
};

/**
 * Simple form hook with minimal configuration
 * @param {Object} initialValues - Initial form values
 * @param {Function} onSubmit - Submit handler
 * @returns {Object} - Simplified form state and methods
 */
export const useSimpleForm = (initialValues = {}, onSubmit = () => {}) => {
  const form = useForm({
    initialValues,
    onSubmit,
    validateOnChange: false,
    validateOnBlur: false,
    validateOnSubmit: false
  });

  return {
    values: form.values,
    setValue: form.setFieldValue,
    handleSubmit: form.handleSubmit,
    reset: form.resetForm,
    isSubmitting: form.isSubmitting,
    getFieldProps: form.getFieldProps
  };
};

/**
 * Form hook with schema validation
 * @param {Object} validationSchema - Validation schema
 * @param {Object} options - Additional options
 * @returns {Object} - Form with schema validation
 */
export const useFormWithSchema = (validationSchema, options = {}) => {
  return useForm({
    ...options,
    validationSchema
  });
};
