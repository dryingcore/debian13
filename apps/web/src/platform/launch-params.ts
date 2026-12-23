export interface LaunchParams {
  bootSkip: boolean;
  open?: string;
  path?: string;
  /** `?welcome=0` disables the first-visit "Sobre mim" window (tests and demos). */
  welcome?: false;
}

/** `?boot=skip`, `?open=<appId>` (implies boot skip), `?path=<url-encoded path>` and `?welcome=0`. */
export function parseLaunchParams(search: string): LaunchParams {
  const params = new URLSearchParams(search);
  const open = params.get('open') ?? undefined;
  const path = params.get('path') ?? undefined;
  const result: LaunchParams = { bootSkip: params.get('boot') === 'skip' || open !== undefined };
  if (open !== undefined) {
    result.open = open;
    if (path !== undefined) result.path = path;
  }
  if (params.get('welcome') === '0') result.welcome = false;
  return result;
}
