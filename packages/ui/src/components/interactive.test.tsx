import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ContextMenu } from './ContextMenu.tsx';
import { Dialog } from './Dialog.tsx';
import { Menu, type MenuItem } from './Menu.tsx';
import { Popover } from './Popover.tsx';
import { Slider } from './Slider.tsx';
import { Switch } from './Switch.tsx';

describe('Menu', () => {
  const open = vi.fn();
  const rename = vi.fn();
  const items: MenuItem[] = [
    { id: 'cut', label: 'Recortar', disabled: true, onSelect: vi.fn() },
    { id: 'open', label: 'Abrir', onSelect: open },
    { type: 'separator' },
    { id: 'rename', label: 'Renomear', onSelect: rename },
  ];

  it('moves with arrows skipping disabled items and separators', async () => {
    const onClose = vi.fn();
    render(<Menu items={items} onClose={onClose} />);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(rename).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalled();
  });

  it('supports type-ahead', async () => {
    render(<Menu items={items} onClose={vi.fn()} />);
    await userEvent.keyboard('r');
    expect(screen.getByRole('menuitem', { name: 'Renomear' })).toHaveFocus();
  });

  it('closes on Escape', async () => {
    const onClose = vi.fn();
    render(<Menu items={items} onClose={onClose} />);
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });
});

function PopoverHarness({ onClose }: { onClose: () => void }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        ref={setAnchor}
        onClick={() => {
          setOpen(true);
        }}
      >
        anchor
      </button>
      <Popover
        anchor={anchor}
        open={open}
        onClose={() => {
          setOpen(false);
          onClose();
        }}
      >
        <button>inside</button>
      </Popover>
    </>
  );
}

describe('Popover', () => {
  it('focuses its content, closes on Escape and returns focus to the anchor', async () => {
    const onClose = vi.fn();
    render(<PopoverHarness onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'anchor' }));
    expect(screen.getByRole('button', { name: 'inside' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'anchor' })).toHaveFocus();
  });
});

describe('ContextMenu', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('flips to stay inside the viewport', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 200,
      height: 150,
    } as DOMRect);
    Object.assign(window, { innerWidth: 1280, innerHeight: 720 });
    render(
      <ContextMenu
        items={[{ id: 'a', label: 'A', onSelect: vi.fn() }]}
        position={{ x: 1270, y: 700 }}
        onClose={vi.fn()}
      />,
    );
    const menu = screen.getByRole('menu');
    expect(parseFloat(menu.style.left) + 200).toBeLessThanOrEqual(1280);
    expect(parseFloat(menu.style.top) + 150).toBeLessThanOrEqual(720);
  });
});

describe('Switch and Slider', () => {
  it('toggles a switch with Space', async () => {
    const onChange = vi.fn();
    render(<Switch checked={false} onChange={onChange} label="Escuro" />);
    screen.getByRole('switch', { name: 'Escuro' }).focus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('steps a slider with arrow keys within bounds', async () => {
    const onChange = vi.fn();
    render(<Slider value={95} min={0} max={100} step={10} onChange={onChange} label="Volume" />);
    const slider = screen.getByRole('slider', { name: 'Volume' });
    expect(slider).toHaveAttribute('aria-valuenow', '95');
    slider.focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith(100);
    await userEvent.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith(85);
  });
});

describe('Dialog', () => {
  it('traps focus inside', async () => {
    render(
      <>
        <button>outside</button>
        <Dialog
          title="Restaurar?"
          open
          onClose={vi.fn()}
          actions={[
            { label: 'Cancelar', onClick: vi.fn() },
            { label: 'Restaurar', variant: 'destructive', onClick: vi.fn() },
          ]}
        />
      </>,
    );
    expect(screen.getByRole('dialog', { name: 'Restaurar?' })).toHaveAttribute(
      'aria-modal',
      'true',
    );
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'outside' })).not.toHaveFocus();
  });
});
