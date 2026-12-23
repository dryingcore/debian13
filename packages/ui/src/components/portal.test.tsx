import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ContextMenu } from './ContextMenu.tsx';
import { Dialog } from './Dialog.tsx';
import { Popover } from './Popover.tsx';

// Window frames use `will-change: transform`, which turns them into the containing block of
// `position: fixed` descendants: overlays must escape to <body> to be positioned in viewport space.
describe('overlays render into document.body', () => {
  it('ContextMenu', () => {
    render(
      <div data-testid="frame">
        <ContextMenu
          items={[{ id: 'a', label: 'A', onSelect: vi.fn() }]}
          position={{ x: 10, y: 10 }}
          onClose={vi.fn()}
        />
      </div>,
    );
    expect(screen.getByTestId('frame')).not.toContainElement(screen.getByRole('menu'));
    expect(screen.getByRole('menu').parentElement).toBe(document.body);
  });

  it('Dialog', () => {
    render(
      <div data-testid="frame">
        <Dialog title="T" open onClose={vi.fn()} actions={[{ label: 'OK', onClick: vi.fn() }]} />
      </div>,
    );
    expect(screen.getByTestId('frame')).not.toContainElement(screen.getByRole('dialog'));
  });

  it('Popover', () => {
    const anchor = document.createElement('button');
    document.body.append(anchor);
    render(
      <div data-testid="frame">
        <Popover anchor={anchor} open onClose={vi.fn()} label="P">
          <button>inside</button>
        </Popover>
      </div>,
    );
    expect(screen.getByTestId('frame')).not.toContainElement(
      screen.getByRole('dialog', { name: 'P' }),
    );
    anchor.remove();
  });
});
