import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import UploadPage from '../pages/UploadPage';

describe('UploadPage', () => {
  it('renders the page title', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/chat with documents/i)).toBeInTheDocument();
  });

  it('renders the upload section', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/upload your document/i)).toBeInTheDocument();
  });

  it('renders feature cards', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/pdf support/i)).toBeInTheDocument();
    expect(screen.getByText(/ai embeddings/i)).toBeInTheDocument();
    expect(screen.getByText(/natural chat/i)).toBeInTheDocument();
  });

  it('has disabled button when no file selected', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    const button = screen.getByText(/select a pdf to continue/i);
    expect(button).toBeDisabled();
  });

  it('renders powered by AI badge', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/powered by ai/i)).toBeInTheDocument();
  });

  it('renders footer', () => {
    render(
      <MemoryRouter>
        <UploadPage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/built with langchain/i)).toBeInTheDocument();
  });
});
