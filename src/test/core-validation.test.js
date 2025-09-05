import { describe, it, expect } from 'vitest';

// Test actual imports step by step
describe('Core Validation Import Tests', () => {
  it('should import V from index', async () => {
    try {
      const { V } = await import('../index.js');
      expect(V).toBeDefined();
      expect(typeof V.required).toBe('function');
      console.log('✓ V imported successfully');
    } catch (error) {
      console.error('✗ V import failed:', error.message);
      throw error;
    }
  });

  it('should create and test a required validator', async () => {
    try {
      const { V } = await import('../index.js');
      const required = V.required();
      
      expect(required).toBeDefined();
      
      // Test the validator
      const result1 = required.validate('');
      const result2 = required.validate('value');
      
      expect(result1.isValid).toBe(false);
      expect(result2.isValid).toBe(true);
      console.log('✓ Required validator works correctly');
    } catch (error) {
      console.error('✗ Required validator test failed:', error.message);
      throw error;
    }
  });

  it('should test email validator', async () => {
    try {
      const { V } = await import('../index.js');
      const email = V.email();
      
      const result1 = email.validate('test@example.com');
      const result2 = email.validate('invalid-email');
      
      expect(result1.isValid).toBe(true);
      expect(result2.isValid).toBe(false);
      console.log('✓ Email validator works correctly');
    } catch (error) {
      console.error('✗ Email validator test failed:', error.message);
      throw error;
    }
  });

  it('should test composite validators', async () => {
    try {
      const { V } = await import('../index.js');
      const requiredEmail = V.all(V.required(), V.email());
      
      const result1 = requiredEmail.validate('');
      const result2 = requiredEmail.validate('invalid');
      const result3 = requiredEmail.validate('test@example.com');
      
      expect(result1.isValid).toBe(false); // Fails required
      expect(result2.isValid).toBe(false); // Fails email
      expect(result3.isValid).toBe(true);  // Passes both
      console.log('✓ Composite validators work correctly');
    } catch (error) {
      console.error('✗ Composite validator test failed:', error.message);
      throw error;
    }
  });
});
