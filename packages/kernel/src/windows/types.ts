export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export type WindowState =
  'normal' | 'minimized' | 'maximized' | 'fullscreen' | 'tiledLeft' | 'tiledRight';

export interface WindowModel {
  id: string;
  pid: number;
  appId: string;
  title: string;
  icon: string;
  /** Effective rectangle (the work area when maximized). */
  bounds: Rect;
  /** Rectangle to return to when leaving maximized/tiled/fullscreen. */
  restoreBounds: Rect;
  state: WindowState;
  stateBeforeMinimize: Exclude<WindowState, 'minimized'>;
  minSize: Size;
}

export interface WindowsState {
  windows: Readonly<Record<string, WindowModel>>;
  /** Stacking order, back to front. */
  order: readonly string[];
  focusedId: string | null;
  workArea: Rect;
}

export interface OpenWindowInput {
  pid: number;
  appId: string;
  title: string;
  icon: string;
  size: Size;
  minSize: Size;
}
