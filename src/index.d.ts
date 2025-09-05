// Type definitions for react-form-validator-plus
import { ReactNode, ComponentProps, FormEvent, ChangeEvent, FocusEvent } from 'react';

// ============================================================================
// Core Types
// ============================================================================

export interface ValidationResult {
  isValid: boolean;
  message: string | null;
  validator?: string;
}

export interface ValidationContext {
  fieldName?: string;
  formData?: Record<string, any>;
  [key: string]: any;
}

// ============================================================================
// Core Validator Classes
// ============================================================================

export declare class Validator {
  message: string;
  isRequired: boolean;
  
  constructor(message?: string);
  
  validate(value: any, context?: ValidationContext): ValidationResult | Promise<ValidationResult>;
  withMessage(message: string): this;
  required(): this;
  when(condition: (value: any, context: ValidationContext) => boolean): this;
  shouldValidate(value: any, context: ValidationContext): boolean;
  isEmpty(value: any): boolean;
  createResult(isValid: boolean, message?: string | null): ValidationResult;
}

export declare class CompositeValidator extends Validator {
  validators: Validator[];
  mode: 'all' | 'any';
  
  constructor(validators?: Validator[], mode?: 'all' | 'any');
  
  add(validator: Validator): this;
  validate(value: any, context?: ValidationContext): ValidationResult | Promise<ValidationResult>;
}

export declare class AsyncValidator extends Validator {
  debounceTime: number;
  
  constructor(message?: string);
  
  debounce(time: number): this;
  validateAsync(value: any, context?: ValidationContext): Promise<ValidationResult>;
  validate(value: any, context?: ValidationContext): Promise<ValidationResult>;
}

export declare class FunctionValidator extends Validator {
  validationFn: (value: any, context: ValidationContext) => boolean | string | ValidationResult;
  
  constructor(validationFn: (value: any, context: ValidationContext) => boolean | string | ValidationResult, message?: string);
  
  validate(value: any, context?: ValidationContext): ValidationResult;
  
  static create(fn: (value: any, context: ValidationContext) => boolean | string | ValidationResult, message?: string): FunctionValidator;
}

export declare class ValidationSchema {
  schema: Record<string, Validator[]>;
  errors: Record<string, string>;
  isValid: boolean;
  
  constructor(schema?: Record<string, Validator | Validator[]>);
  
  field(fieldName: string, validators: Validator | Validator[]): this;
  validate(formData: Record<string, any>, context?: ValidationContext): ValidationResult & { errors: Record<string, string>; schema: ValidationSchema };
  validateField(fieldName: string, value: any, formData?: Record<string, any>, context?: ValidationContext): ValidationResult;
  getError(fieldName: string): string | null;
  hasError(fieldName: string): boolean;
  clearErrors(fieldName?: string): this;
}

export declare namespace ValidationUtils {
  function regex(regex: RegExp, message?: string): FunctionValidator;
  function custom(fn: (value: any, context: ValidationContext) => boolean | string | ValidationResult, message?: string): FunctionValidator;
  function all(...validators: Validator[]): CompositeValidator;
  function any(...validators: Validator[]): CompositeValidator;
}

// ============================================================================
// Built-in Validators
// ============================================================================

export declare class RequiredValidator extends Validator {
  constructor(message?: string);
}

export declare class MinLengthValidator extends Validator {
  minLength: number;
  constructor(minLength: number, message?: string);
}

export declare class MaxLengthValidator extends Validator {
  maxLength: number;
  constructor(maxLength: number, message?: string);
}

export declare class LengthValidator extends Validator {
  minLength: number;
  maxLength: number;
  constructor(minLength: number, maxLength: number, message?: string);
}

export declare class NumericValidator extends Validator {
  constructor(message?: string);
}

export declare class IntegerValidator extends Validator {
  constructor(message?: string);
}

export declare class MinValueValidator extends Validator {
  minValue: number;
  constructor(minValue: number, message?: string);
}

export declare class MaxValueValidator extends Validator {
  maxValue: number;
  constructor(maxValue: number, message?: string);
}

export declare class RangeValidator extends Validator {
  minValue: number;
  maxValue: number;
  constructor(minValue: number, maxValue: number, message?: string);
}

export declare class EmailValidator extends Validator {
  constructor(message?: string);
}

export declare class URLValidator extends Validator {
  constructor(message?: string);
}

export declare class PhoneValidator extends Validator {
  constructor(message?: string);
}

export declare class RegexValidator extends Validator {
  regex: RegExp;
  constructor(regex: RegExp, message?: string);
}

export declare class PasswordStrengthValidator extends Validator {
  config: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
    specialChars: string;
  };
  constructor(options?: Partial<PasswordStrengthValidator['config']> & { message?: string });
}

export declare class PasswordConfirmValidator extends Validator {
  passwordField: string;
  constructor(passwordField?: string, message?: string);
}

export declare class DateValidator extends Validator {
  constructor(message?: string);
}

export declare class MinDateValidator extends Validator {
  minDate: Date;
  constructor(minDate: Date | string, message?: string);
}

export declare class MaxDateValidator extends Validator {
  maxDate: Date;
  constructor(maxDate: Date | string, message?: string);
}

export declare class AgeValidator extends Validator {
  minAge: number;
  maxAge?: number;
  constructor(minAge: number, maxAge?: number, message?: string);
}

export declare class ArrayLengthValidator extends Validator {
  minLength: number;
  maxLength?: number;
  constructor(minLength: number, maxLength?: number, message?: string);
}

export declare class OneOfValidator extends Validator {
  allowedValues: any[];
  constructor(allowedValues: any[], message?: string);
}

export declare class FileTypeValidator extends Validator {
  allowedTypes: string[];
  constructor(allowedTypes: string[], message?: string);
}

export declare class FileSizeValidator extends Validator {
  maxSizeInBytes: number;
  constructor(maxSizeInBytes: number, message?: string);
}

export declare class UniqueValueValidator extends AsyncValidator {
  checkFunction: (value: any, context: ValidationContext) => Promise<boolean>;
  constructor(checkFunction: (value: any, context: ValidationContext) => Promise<boolean>, message?: string);
}

export declare class RemoteValidator extends AsyncValidator {
  url: string;
  method: string;
  constructor(url: string, method?: string, message?: string);
}

export declare class ConditionalValidator extends Validator {
  condition: (value: any, context: ValidationContext) => boolean;
  validator: Validator;
  constructor(condition: (value: any, context: ValidationContext) => boolean, validator: Validator, message?: string);
}

export declare class EqualsFieldValidator extends Validator {
  otherField: string;
  constructor(otherField: string, message?: string);
}

export declare class DifferentFromFieldValidator extends Validator {
  otherField: string;
  constructor(otherField: string, message?: string);
}

// ============================================================================
// Validator Factory
// ============================================================================

export declare namespace V {
  function required(message?: string): RequiredValidator;
  function minLength(min: number, message?: string): MinLengthValidator;
  function maxLength(max: number, message?: string): MaxLengthValidator;
  function length(min: number, max: number, message?: string): LengthValidator;
  function numeric(message?: string): NumericValidator;
  function integer(message?: string): IntegerValidator;
  function min(minValue: number, message?: string): MinValueValidator;
  function max(maxValue: number, message?: string): MaxValueValidator;
  function range(min: number, max: number, message?: string): RangeValidator;
  function email(message?: string): EmailValidator;
  function url(message?: string): URLValidator;
  function phone(message?: string): PhoneValidator;
  function regex(pattern: RegExp, message?: string): RegexValidator;
  function password(options?: Partial<PasswordStrengthValidator['config']>): PasswordStrengthValidator;
  function confirmPassword(passwordField?: string, message?: string): PasswordConfirmValidator;
  function date(message?: string): DateValidator;
  function minDate(minDate: Date | string, message?: string): MinDateValidator;
  function maxDate(maxDate: Date | string, message?: string): MaxDateValidator;
  function age(minAge: number, maxAge?: number, message?: string): AgeValidator;
  function arrayLength(min: number, max?: number, message?: string): ArrayLengthValidator;
  function oneOf(values: any[], message?: string): OneOfValidator;
  function fileType(types: string[], message?: string): FileTypeValidator;
  function fileSize(maxBytes: number, message?: string): FileSizeValidator;
  function fileSizeMB(maxMB: number, message?: string): FileSizeValidator;
  function fileSizeKB(maxKB: number, message?: string): FileSizeValidator;
  function unique(checkFn: (value: any, context: ValidationContext) => Promise<boolean>, message?: string): UniqueValueValidator;
  function remote(url: string, method?: string, message?: string): RemoteValidator;
  function equals(field: string, message?: string): EqualsFieldValidator;
  function different(field: string, message?: string): DifferentFromFieldValidator;
  function when(condition: (value: any, context: ValidationContext) => boolean, validator: Validator, message?: string): ConditionalValidator;
  function custom(fn: (value: any, context: ValidationContext) => boolean | string | ValidationResult, message?: string): FunctionValidator;
  function all(...validators: Validator[]): CompositeValidator;
  function any(...validators: Validator[]): CompositeValidator;
  function requiredEmail(message?: string): CompositeValidator;
  function requiredPhone(message?: string): CompositeValidator;
  function strongPassword(options?: Partial<PasswordStrengthValidator['config']>): CompositeValidator;
  function combine(...validators: Validator[]): CompositeValidator;
  
  const patterns: {
    alphanumeric: RegExp;
    alphabetic: RegExp;
    numeric: RegExp;
    username: RegExp;
    zipCode: RegExp;
    creditCard: RegExp;
    ipAddress: RegExp;
    hexColor: RegExp;
    slug: RegExp;
  };
}

export declare const validator: typeof V;

export declare class SchemaBuilder {
  constructor();
  field(name: string, ...validators: Validator[]): this;
  text(name: string, required?: boolean, min?: number, max?: number): this;
  email(name: string, required?: boolean): this;
  password(name: string, strength?: 'simple' | 'medium' | 'strong'): this;
  confirmPassword(name: string, passwordField?: string): this;
  number(name: string, required?: boolean, min?: number, max?: number): this;
  date(name: string, required?: boolean): this;
  select(name: string, options: any[], required?: boolean): this;
  file(name: string, type?: string, maxSizeMB?: number): this;
  custom(name: string, validator: Validator): this;
  build(): Record<string, Validator[]>;
}

export declare function schema(): SchemaBuilder;

// ============================================================================
// React Hooks
// ============================================================================

export interface UseValidationOptions {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  debounceMs?: number;
  initialValue?: any;
  context?: ValidationContext;
}

export interface UseValidationReturn {
  value: any;
  setValue: (value: any) => void;
  error: string | null;
  isValid: boolean;
  isValidating: boolean;
  touched: boolean;
  dirty: boolean;
  validate: (value?: any, context?: ValidationContext) => Promise<ValidationResult>;
  handleChange: (value: any) => void;
  handleBlur: () => void;
  reset: () => void;
  clearError: () => void;
  showError: boolean;
  hasError: boolean;
  inputProps: {
    value: any;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
  };
}

export declare function useValidation(
  validators?: Validator | Validator[],
  options?: UseValidationOptions
): UseValidationReturn;

export interface UseFieldReturn extends UseValidationReturn {
  name: string;
  inputProps: UseValidationReturn['inputProps'] & {
    name: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  };
  errorProps: {
    id: string;
    role: string;
    'aria-live': string;
  };
}

export declare function useField(
  name: string,
  validators?: Validator | Validator[],
  options?: UseValidationOptions
): UseFieldReturn;

export interface UseAsyncValidationOptions {
  debounceMs?: number;
  validateOnMount?: boolean;
  initialValue?: any;
  context?: ValidationContext;
}

export interface UseAsyncValidationReturn {
  value: any;
  setValue: (value: any) => void;
  error: string | null;
  isValid: boolean;
  isValidating: boolean;
  lastValidatedValue: any;
  validate: (value?: any, context?: ValidationContext) => Promise<ValidationResult>;
  reset: () => void;
  hasError: boolean;
  isPending: boolean;
  isStale: boolean;
  inputProps: {
    value: any;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    'aria-invalid': boolean;
  };
}

export declare function useAsyncValidation(
  asyncValidator: AsyncValidator,
  options?: UseAsyncValidationOptions
): UseAsyncValidationReturn;

export interface UseFormOptions {
  initialValues?: Record<string, any>;
  validationSchema?: Record<string, Validator | Validator[]>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
  debounceMs?: number;
  onSubmit?: (values: Record<string, any>, formHelpers: any) => any;
  onSubmitSuccess?: (result: any, values: Record<string, any>) => void;
  onSubmitError?: (error: any, values: Record<string, any>) => void;
}

export interface UseFormReturn {
  values: Record<string, any>;
  errors: Record<string, string>;
  touched: Record<string, boolean>;
  isValid: boolean;
  isValidating: boolean;
  isSubmitting: boolean;
  submitCount: number;
  isDirty: boolean;
  isPristine: boolean;
  isTouched: boolean;
  setFieldValue: (fieldName: string, value: any) => void;
  setFieldError: (fieldName: string, error: string) => void;
  setFieldTouched: (fieldName: string, isTouched?: boolean) => void;
  getFieldProps: (fieldName: string) => {
    name: string;
    value: any;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  };
  getErrorProps: (fieldName: string) => {
    id: string;
    role: string;
    'aria-live': string;
  };
  hasError: (fieldName: string) => boolean;
  getError: (fieldName: string) => string | null;
  validateField: (fieldName: string, value?: any) => Promise<ValidationResult>;
  validateForm: (values?: Record<string, any>) => Promise<ValidationResult>;
  handleSubmit: (e?: FormEvent) => Promise<any>;
  resetForm: () => void;
  updateSchema: (newSchema: Record<string, Validator | Validator[]>) => void;
  setValues: (values: Record<string, any>) => void;
  setErrors: (errors: Record<string, string>) => void;
  setTouched: (touched: Record<string, boolean>) => void;
  formProps: {
    onSubmit: (e: FormEvent) => Promise<any>;
  };
}

export declare function useForm(options?: UseFormOptions): UseFormReturn;

export declare function useSimpleForm(
  initialValues?: Record<string, any>,
  onSubmit?: (values: Record<string, any>) => any
): {
  values: Record<string, any>;
  setValue: (fieldName: string, value: any) => void;
  handleSubmit: (e?: FormEvent) => Promise<any>;
  reset: () => void;
  isSubmitting: boolean;
  getFieldProps: (fieldName: string) => any;
};

export declare function useFormWithSchema(
  validationSchema: Record<string, Validator | Validator[]>,
  options?: Omit<UseFormOptions, 'validationSchema'>
): UseFormReturn;

// ============================================================================
// React Components
// ============================================================================

export interface ValidatedInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'value'> {
  name: string;
  validators?: Validator[];
  errorClassName?: string;
  validClassName?: string;
  showValidIcon?: boolean;
  showErrorIcon?: boolean;
  debounceMs?: number;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  initialValue?: any;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: any;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedInput: React.ForwardRefExoticComponent<ValidatedInputProps & React.RefAttributes<HTMLInputElement>>;

export interface ValidatedTextareaProps extends Omit<ComponentProps<'textarea'>, 'onChange' | 'value'> {
  name: string;
  validators?: Validator[];
  errorClassName?: string;
  validClassName?: string;
  debounceMs?: number;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  initialValue?: any;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: any;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedTextarea: React.ForwardRefExoticComponent<ValidatedTextareaProps & React.RefAttributes<HTMLTextAreaElement>>;

export interface SelectOption {
  value: any;
  label: string;
  disabled?: boolean;
}

export interface ValidatedSelectProps extends Omit<ComponentProps<'select'>, 'onChange' | 'value'> {
  name: string;
  validators?: Validator[];
  options: SelectOption[];
  placeholder?: string;
  errorClassName?: string;
  validClassName?: string;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  initialValue?: any;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: any;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedSelect: React.ForwardRefExoticComponent<ValidatedSelectProps & React.RefAttributes<HTMLSelectElement>>;

export interface ValidatedCheckboxProps extends Omit<ComponentProps<'input'>, 'onChange' | 'checked' | 'type'> {
  name: string;
  validators?: Validator[];
  label?: ReactNode;
  errorClassName?: string;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  initialValue?: boolean;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: boolean;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedCheckbox: React.ForwardRefExoticComponent<ValidatedCheckboxProps & React.RefAttributes<HTMLInputElement>>;

export interface RadioOption {
  value: any;
  label: string;
  disabled?: boolean;
}

export interface ValidatedRadioGroupProps {
  name: string;
  validators?: Validator[];
  options: RadioOption[];
  errorClassName?: string;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  initialValue?: any;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: any;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedRadioGroup: React.FC<ValidatedRadioGroupProps>;

export interface ValidatedFileInputProps extends Omit<ComponentProps<'input'>, 'onChange' | 'type'> {
  name: string;
  validators?: Validator[];
  errorClassName?: string;
  validateOnChange?: boolean;
  context?: ValidationContext;
  onValidationChange?: (state: {
    name: string;
    value: File | File[] | null;
    isValid: boolean;
    error: string | null;
    touched: boolean;
  }) => void;
}

export declare const ValidatedFileInput: React.ForwardRefExoticComponent<ValidatedFileInputProps & React.RefAttributes<HTMLInputElement>>;

export interface ValidatedFormProps extends Omit<ComponentProps<'form'>, 'onSubmit'> {
  validationSchema?: Record<string, Validator | Validator[]>;
  initialValues?: Record<string, any>;
  onSubmit?: (values: Record<string, any>, formHelpers: any) => any;
  onSubmitSuccess?: (result: any, values: Record<string, any>) => void;
  onSubmitError?: (error: any, values: Record<string, any>) => void;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  validateOnSubmit?: boolean;
  debounceMs?: number;
  children: ReactNode | ((form: UseFormReturn) => ReactNode);
}

export declare const ValidatedForm: React.FC<ValidatedFormProps>;

export declare const FormProvider: React.FC<{ value: UseFormReturn; children: ReactNode }>;

export declare function useFormContext(): UseFormReturn;

export interface FieldGroupProps extends ComponentProps<'div'> {
  name: string;
  label?: ReactNode;
  required?: boolean;
  labelClassName?: string;
  errorClassName?: string;
  description?: ReactNode;
  showOptional?: boolean;
  children: React.ReactElement;
}

export declare const FieldGroup: React.FC<FieldGroupProps>;

export interface ErrorMessageProps extends ComponentProps<'div'> {
  name: string;
  component?: React.ElementType;
  children?: (error: string) => ReactNode;
}

export declare const ErrorMessage: React.FC<ErrorMessageProps>;

export interface FormActionsProps extends ComponentProps<'div'> {
  submitText?: string;
  resetText?: string;
  showReset?: boolean;
  showSubmit?: boolean;
  submitClassName?: string;
  resetClassName?: string;
  disabled?: boolean;
}

export declare const FormActions: React.FC<FormActionsProps>;

// ============================================================================
// Library Constants
// ============================================================================

export declare const VERSION: string;

export declare const LIBRARY_INFO: {
  name: string;
  version: string;
  description: string;
  author: string;
  license: string;
};

// ============================================================================
// Default Export
// ============================================================================

declare const _default: {
  V: typeof V;
  Validators: any;
  validator: typeof V;
  schema: typeof schema;
  useForm: typeof useForm;
  useField: typeof useField;
  useValidation: typeof useValidation;
  ValidatedForm: typeof ValidatedForm;
  ValidatedInput: typeof ValidatedInput;
  FieldGroup: typeof FieldGroup;
  ErrorMessage: typeof ErrorMessage;
  Validator: typeof Validator;
  ValidationSchema: typeof ValidationSchema;
  VERSION: string;
  LIBRARY_INFO: typeof LIBRARY_INFO;
};

export default _default;
