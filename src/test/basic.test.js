import { describe, it, expect } from 'vitest';

// Simple test to verify vitest setup
describe('Basic Setup', () => {
  it('should pass a simple test', () => {
    expect(1 + 1).toBe(2);
  });

  it('should handle strings', () => {
    expect('hello').toBe('hello');
  });
});

// Test our validation logic without React
describe('Core Validation (No React)', () => {
  it('should test validation without imports', () => {
    // Simple validation function
    const isRequired = (value) => {
      if (value === undefined || value === null || value === '') {
        return { isValid: false, message: 'This field is required' };
      }
      return { isValid: true, message: null };
    };

    expect(isRequired('').isValid).toBe(false);
    expect(isRequired('value').isValid).toBe(true);
    expect(isRequired('value').message).toBe(null);
    expect(isRequired('').message).toBe('This field is required');
  });
});
