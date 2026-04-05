import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SourcePanel from '../components/SourcePanel';

const mockSources = [
  { content: 'First chunk content about AI', page: 0, source: 'test.pdf' },
  { content: 'Second chunk about embeddings', page: 2, source: 'test.pdf' },
];

describe('SourcePanel', () => {
  it('renders source references heading', () => {
    render(<SourcePanel sources={mockSources} onClose={() => {}} />);
    expect(screen.getByText(/source references/i)).toBeInTheDocument();
  });

  it('displays correct number of sources', () => {
    render(<SourcePanel sources={mockSources} onClose={() => {}} />);
    expect(screen.getByText(/2 chunks used/i)).toBeInTheDocument();
  });

  it('renders source content', () => {
    render(<SourcePanel sources={mockSources} onClose={() => {}} />);
    expect(screen.getByText(/first chunk content about ai/i)).toBeInTheDocument();
    expect(screen.getByText(/second chunk about embeddings/i)).toBeInTheDocument();
  });

  it('displays page numbers (1-indexed)', () => {
    render(<SourcePanel sources={mockSources} onClose={() => {}} />);
    expect(screen.getByText(/page 1/i)).toBeInTheDocument();
    expect(screen.getByText(/page 3/i)).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(<SourcePanel sources={mockSources} onClose={onClose} />);
    
    // Find the close button (the X button in header)
    const closeButtons = container.querySelectorAll('button');
    await user.click(closeButtons[0]);
    expect(onClose).toHaveBeenCalledOnce();
  });
});
