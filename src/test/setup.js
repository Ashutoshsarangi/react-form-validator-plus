// Import jest-dom matchers without the main import
import { expect } from 'vitest';

// Define the jest-dom matchers manually
const matchers = {
  toBeInTheDocument(received) {
    const pass = received != null;
    return {
      pass,
      message: () => pass 
        ? `Expected element not to be in the document`
        : `Expected element to be in the document`
    };
  },
  
  toBeDisabled(received) {
    const pass = received && (received.disabled === true || received.hasAttribute('disabled'));
    return {
      pass,
      message: () => pass 
        ? `Expected element not to be disabled`
        : `Expected element to be disabled`
    };
  },
  
  toBeEnabled(received) {
    const pass = received && received.disabled !== true && !received.hasAttribute('disabled');
    return {
      pass,
      message: () => pass 
        ? `Expected element not to be enabled`
        : `Expected element to be enabled`
    };
  },
  
  toHaveValue(received, expected) {
    const pass = received && received.value === expected;
    return {
      pass,
      message: () => pass 
        ? `Expected element not to have value ${expected}`
        : `Expected element to have value ${expected}, but got ${received?.value}`
    };
  },
  
  toHaveAttribute(received, attr, value) {
    const hasAttr = received && received.hasAttribute(attr);
    const pass = value === undefined ? hasAttr : (hasAttr && received.getAttribute(attr) === value);
    return {
      pass,
      message: () => pass 
        ? `Expected element not to have attribute ${attr}`
        : `Expected element to have attribute ${attr}`
    };
  },
  
  toHaveClass(received, className) {
    const pass = received && received.classList && received.classList.contains(className);
    return {
      pass,
      message: () => pass 
        ? `Expected element not to have class ${className}`
        : `Expected element to have class ${className}`
    };
  }
};

expect.extend(matchers);
