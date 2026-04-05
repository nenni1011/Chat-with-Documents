import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import TypingIndicator from '../components/TypingIndicator';

describe('TypingIndicator', () => {
  it('renders AI is thinking text', () => {
    render(<TypingIndicator />);
    expect(screen.getByText(/ai is thinking/i)).toBeInTheDocument();
  });

  it('renders three bouncing dots', () => {
    const { container } = render(<TypingIndicator />);
    const dots = container.querySelectorAll('.typing-dot');
    expect(dots).toHaveLength(3);
  });
});
