import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('App', () => {
  it('renders upload page by default', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText(/upload your document/i)).toBeInTheDocument();
  });

  it('redirects unknown routes to upload page', () => {
    render(
      <MemoryRouter initialEntries={['/nonexistent']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByText(/upload your document/i)).toBeInTheDocument();
  });

  it('redirects /chat to / when no state is provided', () => {
    render(
      <MemoryRouter initialEntries={['/chat']}>
        <App />
      </MemoryRouter>,
    );
    // ChatPage redirects to / when no docId
    expect(screen.getByText(/upload your document/i)).toBeInTheDocument();
  });
});
