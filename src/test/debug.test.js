import { describe, it, expect } from 'vitest';

describe('Debug Composite Validator', () => {
  it('should debug the composite validator issue', async () => {
    const { V } = await import('../index.js');
    
    // Test individual validators first
    const required = V.required();
    const email = V.email();
    
    console.log('Testing individual validators:');
    const requiredResult = required.validate('');
    const emailResult = email.validate('');
    
    console.log('Required validator result for empty string:', requiredResult);
    console.log('Email validator result for empty string:', emailResult);
    
    // Test composite validator
    const composite = V.all(required, email);
    console.log('Composite validator:', composite);
    
    const compositeResult = composite.validate('');
    console.log('Composite validator result for empty string:', compositeResult);
    
    // Test with different values
    console.log('\nTesting with "invalid":');
    console.log('Required result:', required.validate('invalid'));
    console.log('Email result:', email.validate('invalid'));
    console.log('Composite result:', composite.validate('invalid'));
    
    console.log('\nTesting with "test@example.com":');
    console.log('Required result:', required.validate('test@example.com'));
    console.log('Email result:', email.validate('test@example.com'));
    console.log('Composite result:', composite.validate('test@example.com'));
  });
});
