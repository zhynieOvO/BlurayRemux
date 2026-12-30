import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../components/Button';
import { StatusBadge } from '../components/StatusBadge';

describe('UI primitives', () => {
  it('renders button variants and sizes cleanly', () => {
    render(
      <>
        <Button onClick={vi.fn()}>Primary</Button>
        <Button variant="subtle" size="sm">
          Subtle
        </Button>
        <Button variant="danger">Danger</Button>
        <Button variant="ghost">Ghost</Button>
      </>
    );

    expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass(
      'bg-[var(--accent)]',
      'h-9',
      'rounded-[var(--radius-control)]'
    );
    expect(screen.getByRole('button', { name: 'Subtle' })).toHaveClass(
      'border-[var(--separator-strong)]',
      'h-8',
      'rounded-[var(--radius-control)]'
    );
    expect(screen.getByRole('button', { name: 'Danger' })).toHaveClass(
      'bg-[var(--danger)]',
      'rounded-[var(--radius-control)]'
    );
    expect(screen.getByRole('button', { name: 'Ghost' })).toHaveClass(
      'text-[var(--ink-secondary)]',
      'rounded-[var(--radius-control)]'
    );
  });

  it('renders localized status badges for running, succeeded, and failed jobs', () => {
    const { rerender } = render(<StatusBadge status="running" locale="en" />);
    expect(screen.getByText('Running')).toHaveClass('text-[#b25000]');

    rerender(<StatusBadge status="succeeded" locale="en" />);
    expect(screen.getByText('Succeeded')).toHaveClass('text-[#1a7f37]');

    rerender(<StatusBadge status="failed" locale="zh" />);
    expect(screen.getByText('失败')).toHaveClass('text-[#d70015]');
  });
});
