import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AddressInput } from './AddressInput';

describe('AddressInput accessibility', () => {
  it('sets aria-invalid and links feedback via aria-describedby for invalid addresses', async () => {
    const user = userEvent.setup();
    render(<AddressInput value="" onChange={() => {}} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'GINVALID');

    await waitFor(() => {
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    const describedBy = input.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    const feedback = document.getElementById(describedBy as string);
    expect(feedback).toBeTruthy();
    expect(feedback?.textContent?.length).toBeGreaterThan(0);
  });

  it('announces detected address type and validation state in a polite live region', async () => {
    const user = userEvent.setup();
    render(<AddressInput value="" onChange={() => {}} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN7');

    await waitFor(() => {
      const live = document.querySelector('[aria-live="polite"]');
      expect(live).toBeTruthy();
      expect(live?.textContent).toMatch(/Classic G-address/i);
    });
  });

  it('does not reserve feedback space unless reserveFeedbackSpace is enabled', () => {
    const { container, rerender } = render(<AddressInput value="" onChange={() => {}} />);
    const feedbackSlot = container.querySelector('[data-testid="address-feedback"]');
    if (feedbackSlot) {
      expect((feedbackSlot as HTMLElement).style.minHeight).not.toBe('6rem');
    }

    rerender(<AddressInput value="" onChange={() => {}} reserveFeedbackSpace />);
    const reservedSlot = container.querySelector('[data-testid="address-feedback"]');
    if (reservedSlot) {
      expect((reservedSlot as HTMLElement).style.minHeight).toBe('6rem');
    }
  });
});
