import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { TruncatedAddress } from './TruncatedAddress';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const ADDRESS = '0x1234567890abcdef1234567890abcdef12345678';

describe('TruncatedAddress', () => {
  it('dismisses a hover-opened tooltip on Escape', () => {
    render(<TruncatedAddress address={ADDRESS} />);
    const button = screen.getByRole('button');

    fireEvent.mouseEnter(button);
    expect(screen.getByRole('tooltip')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('dismisses a focus-opened tooltip on Escape', () => {
    render(<TruncatedAddress address={ADDRESS} />);
    const button = screen.getByRole('button');

    fireEvent.focus(button);
    expect(screen.getByRole('tooltip')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('dismisses a pinned (click-opened) tooltip on Escape', () => {
    render(<TruncatedAddress address={ADDRESS} />);
    const button = screen.getByRole('button');

    fireEvent.click(button);
    expect(screen.getByRole('tooltip')).toBeTruthy();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('keeps the tooltip open when the pointer moves onto it', () => {
    render(<TruncatedAddress address={ADDRESS} />);
    const button = screen.getByRole('button');

    fireEvent.mouseEnter(button);
    const tooltip = screen.getByRole('tooltip');

    fireEvent.mouseLeave(button);
    fireEvent.mouseEnter(tooltip);
    expect(screen.getByRole('tooltip')).toBeTruthy();
  });

  it('wires aria-describedby to the tooltip when visible', () => {
    render(<TruncatedAddress address={ADDRESS} />);
    const button = screen.getByRole('button');

    expect(button.getAttribute('aria-describedby')).toBeNull();

    fireEvent.mouseEnter(button);
    const tooltip = screen.getByRole('tooltip');
    const tooltipId = tooltip.getAttribute('id');

    expect(tooltipId).toBeTruthy();
    expect(button.getAttribute('aria-describedby')).toBe(tooltipId);
  });

  it('copies the address on click when copyOnClick is enabled', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });

    render(<TruncatedAddress address={ADDRESS} copyOnClick />);
    const button = screen.getByRole('button');

    fireEvent.click(button);

    expect(writeText).toHaveBeenCalledWith(ADDRESS);
    const status = await screen.findByRole('status');
    expect(status.textContent).toMatch(/copied/i);
  });
});
