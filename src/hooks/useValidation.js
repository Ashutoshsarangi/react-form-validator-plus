import { useState, useCallback, useRef, useEffect } from 'react';
import { ValidationSchema } from '../core/Validator.js';

/**
 * Core validation hook for individual values
 * @param {Validator|Array<Validator>} validators - Validator(s) to use
 * @param {Object} options - Configuration options
 * @returns {Object} - Validation state and methods
 */
export const useValidation = (validators = [], options = {}) => {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    debounceMs = 300,
    initialValue = '',
    context = {}
  } = options;

  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState(null);
  const [isValid, setIsValid] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [touched, setTouched] = useState(false);
  const [dirty, setDirty] = useState(false);

  const debounceRef = useRef(null);
  const validatorsArray = Array.isArray(validators) ? validators : [validators];

  /**
   * Validate the current value
   */
  const validate = useCallback(async (valueToValidate = value, contextToUse = context) => {
    if (validatorsArray.length === 0) {
      setIsValid(true);
      setError(null);
      return { isValid: true, error: null };
    }

    setIsValidating(true);

    try {
      // Run all validators
      for (const validator of validatorsArray) {
        const result = await validator.validate(valueToValidate, contextToUse);
        
        if (!result.isValid) {
          setIsValid(false);
          setError(result.message);
          setIsValidating(false);
          return { isValid: false, error: result.message };
        }
      }

      // All validators passed
      setIsValid(true);
      setError(null);
      setIsValidating(false);
      return { isValid: true, error: null };
    } catch (err) {
      const errorMessage = err.message || 'Validation error occurred';
      setIsValid(false);
      setError(errorMessage);
      setIsValidating(false);
      return { isValid: false, error: errorMessage };
    }
  }, [value, context, validatorsArray]);

  /**
   * Debounced validation
   */
  const debouncedValidate = useCallback((valueToValidate, contextToUse) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      validate(valueToValidate, contextToUse);
    }, debounceMs);
  }, [validate, debounceMs]);

  /**
   * Handle value change
   */
  const handleChange = useCallback((newValue) => {
    setValue(newValue);
    setDirty(true);

    if (validateOnChange) {
      if (debounceMs > 0) {
        debouncedValidate(newValue, context);
      } else {
        validate(newValue, context);
      }
    }
  }, [validateOnChange, debouncedValidate, validate, context, debounceMs]);

  /**
   * Handle blur event
   */
  const handleBlur = useCallback(() => {
    setTouched(true);

    if (validateOnBlur) {
      validate(value, context);
    }
  }, [validateOnBlur, validate, value, context]);

  /**
   * Reset validation state
   */
  const reset = useCallback(() => {
    setValue(initialValue);
    setError(null);
    setIsValid(true);
    setIsValidating(false);
    setTouched(false);
    setDirty(false);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, [initialValue]);

  /**
   * Clear only the error state
   */
  const clearError = useCallback(() => {
    setError(null);
    setIsValid(true);
  }, []);

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  return {
    // Value state
    value,
    setValue: handleChange,
    
    // Validation state
    error,
    isValid,
    isValidating,
    touched,
    dirty,
    
    // Methods
    validate,
    handleChange,
    handleBlur,
    reset,
    clearError,
    
    // Helper getters
    showError: touched && error,
    hasError: !!error,
    
    // Input props (for easy spreading)
    inputProps: {
      value,
      onChange: (e) => handleChange(e.target.value),
      onBlur: handleBlur
    }
  };
};

/**
 * Hook for validating individual form fields
 * Similar to useValidation but with additional field-specific features
 */
export const useField = (name, validators = [], options = {}) => {
  const validation = useValidation(validators, options);
  
  return {
    ...validation,
    name,
    
    // Enhanced input props with name
    inputProps: {
      ...validation.inputProps,
      name,
      'aria-invalid': !validation.isValid,
      'aria-describedby': validation.hasError ? `${name}-error` : undefined
    },
    
    // Error display props
    errorProps: {
      id: `${name}-error`,
      role: 'alert',
      'aria-live': 'polite'
    }
  };
};

/**
 * Hook for async validation with debouncing and loading states
 */
export const useAsyncValidation = (asyncValidator, options = {}) => {
  const {
    debounceMs = 500,
    validateOnMount = false,
    initialValue = '',
    context = {}
  } = options;

  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState(null);
  const [isValid, setIsValid] = useState(true);
  const [isValidating, setIsValidating] = useState(false);
  const [lastValidatedValue, setLastValidatedValue] = useState(null);

  const debounceRef = useRef(null);
  const abortControllerRef = useRef(null);

  /**
   * Perform async validation
   */
  const validate = useCallback(async (valueToValidate = value, contextToUse = context) => {
    // Cancel previous validation
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsValidating(true);

    try {
      const result = await asyncValidator.validate(valueToValidate, {
        ...contextToUse,
        signal: abortController.signal
      });

      // Check if this validation was cancelled
      if (abortController.signal.aborted) {
        return;
      }

      setIsValid(result.isValid);
      setError(result.isValid ? null : result.message);
      setLastValidatedValue(valueToValidate);
      
      return result;
    } catch (err) {
      if (err.name === 'AbortError') {
        return; // Validation was cancelled
      }
      
      const errorMessage = err.message || 'Async validation failed';
      setIsValid(false);
      setError(errorMessage);
      setLastValidatedValue(valueToValidate);
      
      return { isValid: false, error: errorMessage };
    } finally {
      setIsValidating(false);
    }
  }, [value, context, asyncValidator]);

  /**
   * Debounced validation
   */
  const debouncedValidate = useCallback((valueToValidate, contextToUse) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      validate(valueToValidate, contextToUse);
    }, debounceMs);
  }, [validate, debounceMs]);

  /**
   * Handle value change with debounced validation
   */
  const handleChange = useCallback((newValue) => {
    setValue(newValue);
    debouncedValidate(newValue, context);
  }, [debouncedValidate, context]);

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    setValue(initialValue);
    setError(null);
    setIsValid(true);
    setIsValidating(false);
    setLastValidatedValue(null);
    
    // Cancel pending validations
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, [initialValue]);

  // Validate on mount if requested
  useEffect(() => {
    if (validateOnMount && value) {
      validate(value, context);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    value,
    setValue: handleChange,
    error,
    isValid,
    isValidating,
    lastValidatedValue,
    validate,
    reset,
    
    // Helper getters
    hasError: !!error,
    isPending: isValidating,
    isStale: value !== lastValidatedValue,
    
    // Input props
    inputProps: {
      value,
      onChange: (e) => handleChange(e.target.value),
      'aria-invalid': !isValid
    }
  };
};

/**
 * Hook for validation with dependencies on other fields
 */
export const useDependentValidation = (validators, dependencies = [], options = {}) => {
  const [dependencyValues, setDependencyValues] = useState({});
  
  const validation = useValidation(validators, {
    ...options,
    context: { ...options.context, formData: dependencyValues }
  });

  /**
   * Update dependency values
   */
  const updateDependencies = useCallback((newDependencies) => {
    setDependencyValues(prev => ({
      ...prev,
      ...newDependencies
    }));
  }, []);

  /**
   * Re-validate when dependencies change
   */
  useEffect(() => {
    if (Object.keys(dependencyValues).length > 0) {
      validation.validate(validation.value, { 
        ...options.context, 
        formData: dependencyValues 
      });
    }
  }, [dependencyValues]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    ...validation,
    dependencyValues,
    updateDependencies,
    
    // Helper to check if specific dependencies are available
    hasDependencies: dependencies.every(dep => dependencyValues[dep] !== undefined)
  };
};
