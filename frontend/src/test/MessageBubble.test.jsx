import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import MessageBubble from '../components/MessageBubble';

describe('MessageBubble', () => {
  it('renders user message', () => {
    const msg = { id: '1', role: 'user', content: 'What is this document about?' };
    render(<MessageBubble message={msg} onViewSources={null} />);
    expect(screen.getByText(/what is this document about/i)).toBeInTheDocument();
  });

  it('renders assistant message with markdown', () => {
    const msg = {
      id: '2',
      role: 'assistant',
      content: 'This document discusses **AI** technology.',
      sources: [],
    };
    render(<MessageBubble message={msg} onViewSources={null} />);
    expect(screen.getByText(/ai/i)).toBeInTheDocument();
  });

  it('renders error message with correct styling', () => {
    const msg = {
      id: '3',
      role: 'assistant',
      content: 'Sorry, an error occurred.',
      isError: true,
      sources: [],
    };
    const { container } = render(<MessageBubble message={msg} onViewSources={null} />);
    expect(container.querySelector('.bg-red-50')).toBeTruthy();
  });

  it('shows view sources button when sources exist', () => {
    const msg = {
      id: '4',
      role: 'assistant',
      content: 'Answer text',
      sources: [{ content: 'chunk', page: 1 }],
    };
    const onView = vi.fn();
    render(<MessageBubble message={msg} onViewSources={onView} />);
    expect(screen.getByText(/view 1 source/i)).toBeInTheDocument();
  });

  it('does not show sources button for user messages', () => {
    const msg = { id: '5', role: 'user', content: 'Hello' };
    render(<MessageBubble message={msg} onViewSources={null} />);
    expect(screen.queryByText(/view.*source/i)).not.toBeInTheDocument();
  });
});
