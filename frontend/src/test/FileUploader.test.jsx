import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FileUploader from '../components/FileUploader';

describe('FileUploader', () => {
  it('renders drop zone when no file selected', () => {
    render(
      <FileUploader onFileSelect={() => {}} selectedFile={null} onRemoveFile={() => {}} />,
    );
    expect(screen.getByText(/drag & drop your pdf here/i)).toBeInTheDocument();
  });

  it('shows max file size hint', () => {
    render(
      <FileUploader onFileSelect={() => {}} selectedFile={null} onRemoveFile={() => {}} />,
    );
    expect(screen.getByText(/maximum file size/i)).toBeInTheDocument();
  });

  it('displays selected file info', () => {
    const mockFile = new File(['test content'], 'document.pdf', {
      type: 'application/pdf',
    });
    Object.defineProperty(mockFile, 'size', { value: 1048576 }); // 1MB

    render(
      <FileUploader
        onFileSelect={() => {}}
        selectedFile={mockFile}
        onRemoveFile={() => {}}
      />,
    );
    expect(screen.getByText('document.pdf')).toBeInTheDocument();
    expect(screen.getByText(/1\.0 MB/i)).toBeInTheDocument();
    expect(screen.getByText(/file ready for processing/i)).toBeInTheDocument();
  });

  it('calls onRemoveFile when remove button is clicked', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const mockFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    render(
      <FileUploader
        onFileSelect={() => {}}
        selectedFile={mockFile}
        onRemoveFile={onRemove}
      />,
    );

    // Click the X button to remove
    const removeButton = screen.getByRole('button');
    await user.click(removeButton);
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
