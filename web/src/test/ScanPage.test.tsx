import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ScanPage,
  sourceFilterStorageKey,
  sourceSortStorageKey,
  sourceViewStorageKey,
} from '../features/sources/ScanPage';

const longPathSource = {
  id: 'disc-1',
  name: '倩女幽魂.A.Chinese.Ghost.Story.AKA.Sien.lui.yau.wan.1987.FRA.UHD.Blu-ray.2160p.DV.HDR.HEVC.DTS-HD.MA.7.1-sh@CHDBits',
  path: '/bd_input/倩女幽魂.A.Chinese.Ghost.Story.AKA.Sien.lui.yau.wan.1987.FRA.UHD.Blu-ray.2160p.DV.HDR.HEVC.DTS-HD.MA.7.1-sh@CHDBits',
  type: 'bdmv' as const,
  size: 1024,
  modifiedAt: '2026-03-29T12:00:00Z',
};

const secondSource = {
  ...longPathSource,
  id: 'disc-2',
  name: 'Another Disc',
  path: '/bd_input/Another Disc/BDMV',
};

const isoSource = {
  ...longPathSource,
  id: 'iso-1',
  name: 'Nightcrawler',
  path: '/bd_input/Nightcrawler.iso',
  type: 'iso' as const,
};

afterEach(() => {
  window.localStorage.clear();
});

describe('ScanPage', () => {
  it('renders selectable source cards with type badge, size, and title attributes', () => {
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, isoSource]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: /scan sources/i })).toBeInTheDocument();
    expect(screen.getByText('BDMV')).toBeInTheDocument();
    expect(screen.getByText('ISO')).toBeInTheDocument();
    expect(screen.getAllByText('1.0 KB')).toHaveLength(2);
    expect(screen.getByText(longPathSource.name)).toHaveAttribute('title', longPathSource.name);
    expect(screen.getByText(longPathSource.path)).toHaveAttribute('title', longPathSource.path);
  });

  it('marks the selected source radio input and highlights its card', () => {
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource]}
        selectedSourceId={longPathSource.id}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const radio = screen.getByRole('radio', { name: new RegExp(longPathSource.name, 'i') });
    expect(radio).toBeChecked();
    expect(radio.closest('[data-selected="true"]')).toHaveClass('border-[#0071e3]');
  });

  it('keeps continue disabled until a source is selected and forwards selection changes', () => {
    const onSelectSource = vi.fn();
    const onNext = vi.fn();
    const { rerender } = render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={onSelectSource}
        onNext={onNext}
      />
    );

    const nextButton = screen.getByRole('button', { name: /continue/i });
    expect(nextButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText(new RegExp(secondSource.name, 'i')));
    expect(onSelectSource).toHaveBeenCalledWith(secondSource.id);
    expect(onNext).not.toHaveBeenCalled();

    rerender(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={secondSource.id}
        onScan={vi.fn()}
        onSelectSource={onSelectSource}
        onNext={onNext}
      />
    );

    const enabledNextButton = screen.getByRole('button', { name: /continue/i });
    expect(enabledNextButton).not.toBeDisabled();
    fireEvent.click(enabledNextButton);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('shows empty state copy mentioning BDMV and ISO support', () => {
    const { rerender } = render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/BDMV folders and ISO files/i)).toBeInTheDocument();

    rerender(
      <ScanPage
        locale="zh"
        loading={false}
        error={null}
        sources={[]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/BDMV 目录和 ISO 文件/i)).toBeInTheDocument();
    expect(screen.queryByText('/bd_input')).not.toBeInTheDocument();
  });

  it('supports bidirectional sorting, natural numeric name sorting, persistence, and search filtering', () => {
    const disc10 = {
      id: 'disc-10',
      name: 'Disc 10',
      path: '/bd_input/Disc 10',
      type: 'bdmv' as const,
      size: 300,
      modifiedAt: '2026-01-01T00:00:00Z',
    };
    const disc2 = {
      id: 'disc-2',
      name: 'Disc 2',
      path: '/bd_input/Disc 2.iso',
      type: 'iso' as const,
      size: 100,
      modifiedAt: '2026-02-01T00:00:00Z',
    };
    const zulu = {
      id: 'zulu',
      name: 'Zulu ISO',
      path: '/bd_input/Zulu.iso',
      type: 'iso' as const,
      size: 200,
      modifiedAt: '2026-03-01T00:00:00Z',
    };

    const { unmount } = render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[disc10, disc2, zulu]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const cardTitles = () =>
      screen.getAllByRole('radio').map((radio) => radio.getAttribute('aria-label')?.replace(/^Select /, ''));

    // Default: Modified desc (Newest first)
    expect(cardTitles()).toEqual(['Zulu ISO', 'Disc 2', 'Disc 10']);
    expect(screen.getByRole('button', { name: /toggle sort direction: newest/i })).toBeInTheDocument();

    // Flip Modified to asc (Oldest first) via direction toggle button
    fireEvent.click(screen.getByRole('button', { name: /toggle sort direction: newest/i }));
    expect(cardTitles()).toEqual(['Disc 10', 'Disc 2', 'Zulu ISO']);
    expect(screen.getByRole('button', { name: /toggle sort direction: oldest/i })).toBeInTheDocument();

    // Switch to Name -> defaults to asc with natural numeric order (Disc 2 before Disc 10)
    const nameBtn = screen.getByRole('button', { name: /^name$/i });
    fireEvent.click(nameBtn);
    expect(nameBtn).toHaveAttribute('aria-pressed', 'true');
    expect(cardTitles()).toEqual(['Disc 2', 'Disc 10', 'Zulu ISO']);
    expect(screen.getByRole('button', { name: /toggle sort direction: a → z/i })).toBeInTheDocument();

    // Clicking active Name segment again flips to Z → A
    fireEvent.click(nameBtn);
    expect(cardTitles()).toEqual(['Zulu ISO', 'Disc 10', 'Disc 2']);
    expect(screen.getByRole('button', { name: /toggle sort direction: z → a/i })).toBeInTheDocument();

    // Switch to Size -> defaults to Largest first, click direction flips to Smallest first
    const sizeBtn = screen.getByRole('button', { name: /^size$/i });
    fireEvent.click(sizeBtn);
    expect(cardTitles()).toEqual(['Disc 10', 'Zulu ISO', 'Disc 2']);
    fireEvent.click(screen.getByRole('button', { name: /toggle sort direction: largest/i }));
    expect(cardTitles()).toEqual(['Disc 2', 'Zulu ISO', 'Disc 10']);
    expect(JSON.parse(window.localStorage.getItem(sourceSortStorageKey) ?? '{}')).toEqual({
      sortBy: 'size',
      sortOrder: 'asc',
    });

    // Search filter + clear filter
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zulu' } });
    expect(cardTitles()).toEqual(['Zulu ISO']);
    fireEvent.click(screen.getByRole('button', { name: /clear filter/i }));
    expect(cardTitles()).toEqual(['Disc 2', 'Zulu ISO', 'Disc 10']);

    // Persisted sort restores on remount
    unmount();
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[disc10, disc2, zulu]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(cardTitles()).toEqual(['Disc 2', 'Zulu ISO', 'Disc 10']);
    expect(screen.getByRole('button', { name: /^size$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('selects source and advances on double-clicking a source card', () => {
    const onSelectSource = vi.fn();
    const onNext = vi.fn();
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={onSelectSource}
        onNext={onNext}
      />
    );

    const cardLabel = screen.getByText(secondSource.name).closest('label');
    expect(cardLabel).not.toBeNull();
    fireEvent.doubleClick(cardLabel!);
    expect(onSelectSource).toHaveBeenCalledWith(secondSource.id);
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it('shows delete only for remuxed sources and confirms before requesting deletion', () => {
    const onDeleteSource = vi.fn();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={null}
        remuxedSourceIds={[longPathSource.id]}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onDeleteSource={onDeleteSource}
        onNext={vi.fn()}
      />
    );

    const remuxedCard = screen.getByText(longPathSource.name).closest('.mac-card') as HTMLElement;
    const unremuxedCard = screen.getByText(secondSource.name).closest('.mac-card') as HTMLElement;
    expect(within(remuxedCard).getByText('Remuxed')).toBeInTheDocument();
    expect(within(unremuxedCard).queryByText('Remuxed')).not.toBeInTheDocument();
    const deleteButton = screen.getByRole('button', { name: /delete source/i });
    fireEvent.click(deleteButton);

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining(longPathSource.name));
    expect(onDeleteSource).toHaveBeenCalledWith(longPathSource.id);
    confirm.mockRestore();
  });

  it('filters sources by remuxed status with live counts, persistence, and reset', () => {
    const { unmount } = render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource, isoSource]}
        selectedSourceId={null}
        remuxedSourceIds={[longPathSource.id, 'stale-removed-id']}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const statusGroup = screen.getByRole('group', { name: /filter by remux status/i });
    const allBtn = within(statusGroup).getByRole('button', { name: /all 3/i });
    const unremuxedBtn = within(statusGroup).getByRole('button', { name: /unremuxed 2/i });
    const remuxedBtn = within(statusGroup).getByRole('button', { name: /remuxed 1/i });

    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(3);

    // Filter to Remuxed only
    fireEvent.click(remuxedBtn);
    expect(remuxedBtn).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(sourceFilterStorageKey)).toBe('remuxed');
    expect(screen.getAllByRole('radio')).toHaveLength(1);
    expect(screen.getByText(longPathSource.name)).toBeInTheDocument();
    expect(screen.queryByText(secondSource.name)).not.toBeInTheDocument();
    expect(screen.getByText('1 / 3')).toBeInTheDocument();

    // Combine with non-matching search -> shows empty state with Show All reset button
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Nightcrawler' } });
    expect(screen.getByText(/no matching sources/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /show all/i }));
    expect(allBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('radio')).toHaveLength(3);

    // Filter to Unremuxed only and verify persistence across remount
    fireEvent.click(unremuxedBtn);
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByText(longPathSource.name)).not.toBeInTheDocument();
    expect(screen.getByText(secondSource.name)).toBeInTheDocument();
    expect(screen.getByText(isoSource.name)).toBeInTheDocument();

    unmount();
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource, isoSource]}
        selectedSourceId={null}
        remuxedSourceIds={[longPathSource.id]}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByText(longPathSource.name)).not.toBeInTheDocument();
  });

  it('switches between card grid and compact list views with persistence, selection, and delete', () => {
    const onSelectSource = vi.fn();
    const onNext = vi.fn();
    const onDeleteSource = vi.fn();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { unmount } = render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={longPathSource.id}
        remuxedSourceIds={[longPathSource.id]}
        onScan={vi.fn()}
        onSelectSource={onSelectSource}
        onDeleteSource={onDeleteSource}
        onNext={onNext}
      />
    );

    const viewGroup = screen.getByRole('group', { name: /view mode/i });
    const gridBtn = within(viewGroup).getByRole('button', { name: /card view/i });
    const compactBtn = within(viewGroup).getByRole('button', { name: /compact view/i });
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
    expect(document.querySelector('[data-view="grid"]')).not.toBeNull();

    // Switch to compact list view
    fireEvent.click(compactBtn);
    expect(compactBtn).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(sourceViewStorageKey)).toBe('compact');
    expect(document.querySelector('[data-view="compact"]')).not.toBeNull();
    expect(screen.queryByText(longPathSource.path)).not.toBeInTheDocument();
    expect(screen.getByText(longPathSource.name)).toBeInTheDocument();

    // Double-clicking compact row advances to next step
    const secondLabel = screen.getByText(secondSource.name).closest('label');
    expect(secondLabel).not.toBeNull();
    fireEvent.doubleClick(secondLabel!);
    expect(onSelectSource).toHaveBeenCalledWith(secondSource.id);
    expect(onNext).toHaveBeenCalledTimes(1);

    // Delete works in compact view
    fireEvent.click(screen.getByRole('button', { name: /delete source/i }));
    expect(onDeleteSource).toHaveBeenCalledWith(longPathSource.id);

    // Persists compact view across remount
    unmount();
    render(
      <ScanPage
        locale="en"
        loading={false}
        error={null}
        sources={[longPathSource, secondSource]}
        selectedSourceId={null}
        onScan={vi.fn()}
        onSelectSource={vi.fn()}
        onNext={vi.fn()}
      />
    );
    expect(document.querySelector('[data-view="compact"]')).not.toBeNull();
    confirm.mockRestore();
  });
});
