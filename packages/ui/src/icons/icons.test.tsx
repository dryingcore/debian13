import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon.tsx';
import { ICON_NAMES, iconUrl } from './registry.ts';

describe('icons', () => {
  it('has a vendored file for every declared icon name', () => {
    for (const name of ICON_NAMES)
      expect(iconUrl(name), name).toMatch(/^(data:image\/svg\+xml|\/).+/);
  });

  it('hides decorative icons from assistive technology', () => {
    const { container } = render(<Icon name="folder" />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('labels meaningful icons and renders symbolic ones as a mask', () => {
    render(<Icon name="window-close-symbolic" label="Fechar" />);
    const icon = screen.getByRole('img', { name: 'Fechar' });
    expect(icon.tagName).toBe('SPAN');
    expect(icon.style.getPropertyValue('mask-image')).toBe(
      `url("${iconUrl('window-close-symbolic')}")`,
    );
  });
});
