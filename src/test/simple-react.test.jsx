import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';

// Simple React component test
describe('Simple React Component Tests', () => {
  function SimpleComponent() {
    return <div data-testid="simple">Hello World</div>;
  }

  it('should render a simple React component', () => {
    render(<SimpleComponent />);
    
    const element = screen.getByTestId('simple');
    expect(element).toBeInTheDocument();
    expect(element.textContent).toBe('Hello World');
  });

  it('should render a simple input', () => {
    function SimpleInput() {
      return (
        <input 
          data-testid="simple-input" 
          placeholder="Test input"
          disabled={false}
        />
      );
    }
    
    render(<SimpleInput />);
    
    const input = screen.getByTestId('simple-input');
    expect(input).toBeInTheDocument();
    expect(input).not.toBeDisabled();
  });
});
