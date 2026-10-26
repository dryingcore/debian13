import { useState, type DragEvent } from 'react';

export const PATHS_MIME = 'application/x-portfolio-paths';

/** Data dragged between Files windows / the sidebar. */
export function setDraggedPaths(event: DragEvent, paths: readonly string[]): void {
  event.dataTransfer.setData(PATHS_MIME, JSON.stringify(paths));
  event.dataTransfer.effectAllowed = 'copyMove';
}

export function draggedPaths(transfer: DataTransfer): string[] | null {
  const raw = transfer.getData(PATHS_MIME);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((p): p is string => typeof p === 'string') : null;
  } catch {
    return null;
  }
}

const accepts = (transfer: DataTransfer) =>
  transfer.types.includes(PATHS_MIME) || transfer.types.includes('Files');

/** Drop-target handlers: accepts dragged paths and files from the visitor's computer. */
export function useFileDrop(onDrop: (transfer: DataTransfer, copy: boolean) => void) {
  const [over, setOver] = useState(false);
  return {
    over,
    handlers: {
      onDragOver: (event: DragEvent) => {
        if (!accepts(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = event.ctrlKey ? 'copy' : 'move';
        setOver(true);
      },
      onDragLeave: () => {
        setOver(false);
      },
      onDrop: (event: DragEvent) => {
        if (!accepts(event.dataTransfer)) return;
        event.preventDefault();
        event.stopPropagation();
        setOver(false);
        onDrop(event.dataTransfer, event.ctrlKey);
      },
    },
  };
}
