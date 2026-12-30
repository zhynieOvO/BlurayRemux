import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BDInfoPage } from '../features/bdinfo/BDInfoPage';

const source = {
  id: 'disc-1',
  name: 'The Amateur 2025',
  path: '/bd_input/The Amateur 2025/BDMV',
  type: 'bdmv' as const,
  size: 1,
  modifiedAt: '2026-03-31T12:00:00Z',
};

const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
const originalSecureContextDescriptor = Object.getOwnPropertyDescriptor(window, 'isSecureContext');

function mockClipboard(value: unknown) {
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value,
  });
}

function mockSecureContext(value: boolean) {
  Object.defineProperty(window, 'isSecureContext', {
    configurable: true,
    value,
  });
}

afterEach(() => {
  if (originalClipboardDescriptor) {
    Object.defineProperty(navigator, 'clipboard', originalClipboardDescriptor);
  } else {
    // @ts-expect-error cleanup test-injected clipboard
    delete navigator.clipboard;
  }
  if (originalSecureContextDescriptor) {
    Object.defineProperty(window, 'isSecureContext', originalSecureContextDescriptor);
  }
  vi.restoreAllMocks();
});

describe('BDInfoPage', () => {
  it('renders clean single-pane BDInfo editor with paste button and collapsible sample', () => {
    render(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /^bdinfo$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /paste clipboard/i })).toBeEnabled();
    const textarea = screen.getByPlaceholderText(/paste full bdinfo text/i);
    expect(textarea).toBeInTheDocument();
    expect(textarea).toHaveClass('mac-input');
    expect(textarea.closest('.mac-card')).not.toBeNull();
    expect(screen.getByText(/bdinfo example/i)).toBeInTheDocument();
    expect(screen.getByText(/disc title:\s+the amateur 2025/i)).toBeInTheDocument();
  });

  it('pastes BDInfo text from clipboard in one click and shows confirmation feedback', async () => {
    const readText = vi.fn().mockResolvedValue('PLAYLIST REPORT:\nName: 00800.MPLS');
    mockClipboard({ readText });
    const onTextChange = vi.fn();

    render(
      <BDInfoPage
        locale="zh"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /粘贴剪贴板/i }));

    await waitFor(() => {
      expect(readText).toHaveBeenCalledTimes(1);
      expect(onTextChange).toHaveBeenCalledWith('PLAYLIST REPORT:\nName: 00800.MPLS');
    });
    expect(screen.getByRole('button', { name: /已粘贴/i })).toBeInTheDocument();
  });

  it('shows inline status when clipboard is empty or unavailable and focuses textarea', async () => {
    mockClipboard({ readText: vi.fn().mockResolvedValue('   ') });
    const onTextChange = vi.fn();

    render(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /paste clipboard/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/clipboard is empty/i);
    });
    expect(onTextChange).not.toHaveBeenCalled();

    mockSecureContext(true);
    mockClipboard({ readText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) });
    fireEvent.click(screen.getByRole('button', { name: /paste clipboard/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/clipboard permission was denied/i);
    });
    const textarea = screen.getByPlaceholderText(/paste full bdinfo text/i);
    expect(document.activeElement).toBe(textarea);

    mockSecureContext(false);
    mockClipboard(undefined);
    fireEvent.click(screen.getByRole('button', { name: /paste clipboard/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/unsafely-treat-insecure-origin-as-secure/i);
    });

    fireEvent.change(textarea, { target: { value: 'PLAYLIST REPORT' } });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('accepts global Ctrl+V paste events anywhere on the BDInfo page', () => {
    const onTextChange = vi.fn();
    render(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={vi.fn()}
      />
    );

    const pasteEvent = new Event('paste', { bubbles: true, cancelable: true }) as Event & {
      clipboardData: { getData: (type: string) => string };
    };
    pasteEvent.clipboardData = {
      getData: (type: string) => (type === 'text/plain' ? 'PLAYLIST REPORT:\nName: 00800.MPLS' : ''),
    };
    window.dispatchEvent(pasteEvent);

    expect(onTextChange).toHaveBeenCalledWith('PLAYLIST REPORT:\nName: 00800.MPLS');
  });

  it('updates and clears textarea content through onTextChange', () => {
    const onTextChange = vi.fn();
    const { rerender } = render(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/paste full bdinfo text/i), {
      target: { value: 'PLAYLIST REPORT' },
    });
    expect(onTextChange).toHaveBeenCalledWith('PLAYLIST REPORT');

    rerender(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText="PLAYLIST REPORT"
        parsed={null}
        error={null}
        loading={false}
        onBack={vi.fn()}
        onTextChange={onTextChange}
        onSubmit={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /clear/i }));
    expect(onTextChange).toHaveBeenLastCalledWith('');
  });

  it('preserves submit gating, loading hint, error alert, and action callbacks', () => {
    const onBack = vi.fn();
    const onSubmit = vi.fn();
    const { rerender } = render(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText=""
        parsed={null}
        error={null}
        loading={false}
        onBack={onBack}
        onTextChange={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByRole('button', { name: /continue/i })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /back/i }));
    expect(onBack).toHaveBeenCalledTimes(1);

    rerender(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText="PLAYLIST REPORT"
        parsed={null}
        error={null}
        loading={true}
        onBack={onBack}
        onTextChange={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByRole('button', { name: /parsing/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /paste clipboard/i })).toBeDisabled();
    expect(screen.getByText(/MakeMKV is checking the playlist and tracks/i)).toBeInTheDocument();

    rerender(
      <BDInfoPage
        locale="en"
        source={source}
        bdinfoText="PLAYLIST REPORT"
        parsed={null}
        error="Invalid BDInfo"
        loading={false}
        onBack={onBack}
        onTextChange={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid BDInfo');
    const enabledSubmitButton = screen.getByRole('button', { name: /continue/i });
    expect(enabledSubmitButton).not.toBeDisabled();
    fireEvent.click(enabledSubmitButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
