import { describe, it, expect } from 'vitest';

describe('Debug Composite Validator Logic', () => {
  it('should debug the composite validator step by step', async () => {
    const { V } = await import('../index.js');
    
    const required = V.required();
    const email = V.email();
    const composite = V.all(required, email);
    
    console.log('=== Testing empty string with composite validator ===');
    
    // Test shouldValidate for each validator
    console.log('RequiredValidator.shouldValidate(""):', required.shouldValidate(''));
    console.log('EmailValidator.shouldValidate(""):', email.shouldValidate(''));
    console.log('CompositeValidator.shouldValidate(""):', composite.shouldValidate(''));
    
    // Simulate the filtering logic
    const value = '';
    const context = {};
    
    const validatorsToRun = composite.validators.filter(validator => validator.shouldValidate(value, context));
    console.log('Validators that will run:', validatorsToRun.map(v => v.constructor.name));
    
    const results = validatorsToRun.map(validator => {
      const result = validator.validate(value, context);
      console.log(`${validator.constructor.name}.validate("") result:`, result);
      return result;
    });
    
    console.log('All results:', results);
    
    // Check mode logic
    console.log('Composite mode:', composite.mode);
    if (composite.mode === 'all') {
      const failedResult = results.find(result => !result.isValid);
      console.log('Failed result found:', failedResult);
      if (failedResult) {
        console.log('Should return failed result:', failedResult);
      } else {
        console.log('No failed result, should return success');
      }
    }
    
    const finalResult = composite.validate('');
    console.log('Final composite result:', finalResult);
  });
});
