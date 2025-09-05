// Import core validation classes for local use and re-export
import {
  Validator,
  CompositeValidator,
  AsyncValidator,
  FunctionValidator,
  ValidationSchema,
  ValidationUtils
} from './core/Validator.js';

// Re-export core validation classes
export {
  Validator,
  CompositeValidator,
  AsyncValidator,
  FunctionValidator,
  ValidationSchema,
  ValidationUtils
};

// Built-in validators
export {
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
} from './validators/BuiltInValidators.js';

// Import validator factory for local use and re-export
import {
  V,
  Validators,
  SchemaBuilder,
  validator,
  schema
} from './validators/ValidatorFactory.js';

// Re-export for named imports
export {
  V,
  Validators,
  SchemaBuilder,
  validator,
  schema
};

// Import React hooks for local use and re-export
import {
  useValidation,
  useField,
  useAsyncValidation,
  useDependentValidation
} from './hooks/useValidation.js';

import {
  useForm,
  useSimpleForm,
  useFormWithSchema
} from './hooks/useForm.js';

// Re-export React hooks
export {
  useValidation,
  useField,
  useAsyncValidation,
  useDependentValidation,
  useForm,
  useSimpleForm,
  useFormWithSchema
};

// Import React components for local use and re-export
import {
  ValidatedInput,
  ValidatedTextarea,
  ValidatedSelect,
  ValidatedCheckbox,
  ValidatedRadioGroup,
  ValidatedFileInput
} from './components/ValidatedInput.jsx';

import {
  ValidatedForm,
  FormProvider,
  useFormContext,
  FieldGroup,
  ErrorMessage,
  FormActions,
  FormSummary,
  FormDebug,
  ConditionalField,
  FieldArray,
  FormProgress
} from './components/FormComponents.jsx';

// Re-export React components
export {
  ValidatedInput,
  ValidatedTextarea,
  ValidatedSelect,
  ValidatedCheckbox,
  ValidatedRadioGroup,
  ValidatedFileInput,
  ValidatedForm,
  FormProvider,
  useFormContext,
  FieldGroup,
  ErrorMessage,
  FormActions,
  FormSummary,
  FormDebug,
  ConditionalField,
  FieldArray,
  FormProgress
};

// Library information
export const VERSION = '1.0.0';

export const LIBRARY_INFO = {
  name: 'react-form-validator-plus',
  version: VERSION,
  description: 'A powerful, extensible React form validation library',
  author: 'Your Name',
  license: 'MIT'
};

// Default export with commonly used items
export default {
  // Most commonly used validators
  V,
  Validators,
  validator,
  schema,
  
  // Most commonly used hooks
  useForm,
  useField,
  useValidation,
  
  // Most commonly used components
  ValidatedForm,
  ValidatedInput,
  FieldGroup,
  ErrorMessage,
  
  // Core classes for extensions
  Validator,
  ValidationSchema,
  
  // Library info
  VERSION,
  LIBRARY_INFO
};
