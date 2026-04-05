import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import ChatWindow from '../components/ChatWindow';

describe('ChatWindow', () => {
  it('renders empty state when no messages', () => {
    render(<ChatWindow messages={[]} loading={false} onViewSources={() => {}} />);
    expect(screen.getByText(/start a conversation/i)).toBeInTheDocument();
  });

  it('renders messages', () => {
    const messages = [
      { id: '1', role: 'user', content: 'Hello!' },
      { id: '2', role: 'assistant', content: 'Hi there!', sources: [] },
    ];
    render(<ChatWindow messages={messages} loading={false} onViewSources={() => {}} />);
    expect(screen.getByText(/hello!/i)).toBeInTheDocument();
    expect(screen.getByText(/hi there!/i)).toBeInTheDocument();
  });

  it('shows typing indicator when loading', () => {
    render(<ChatWindow messages={[]} loading={true} onViewSources={() => {}} />);
    expect(screen.getByText(/ai is thinking/i)).toBeInTheDocument();
  });

  it('hides empty state when loading', () => {
    // When loading is true but messages is empty, typing indicator shows
    render(<ChatWindow messages={[]} loading={true} onViewSources={() => {}} />);
    // Empty state should not show when loading
    // (it only shows when both empty and not loading)
    expect(screen.queryByText(/start a conversation/i)).not.toBeInTheDocument();
  });
});
