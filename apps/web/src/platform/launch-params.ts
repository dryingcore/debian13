export interface LaunchParams {
  bootSkip: boolean;
  open?: string;
  path?: string;
}

/** `?boot=skip`, `?open=<appId>` (implies boot skip) and `?path=<url-encoded path>`. */
export function parseLaunchParams(search: string): LaunchParams {
  const params = new URLSearchParams(search);
  const open = params.get('open') ?? undefined;
  const path = params.get('path') ?? undefined;
  const result: LaunchParams = { bootSkip: params.get('boot') === 'skip' || open !== undefined };
  if (open !== undefined) {
    result.open = open;
    if (path !== undefined) result.path = path;
  }
  return result;
}
