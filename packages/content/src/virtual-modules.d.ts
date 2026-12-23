declare module 'virtual:base-disk' {
  import type { BaseDiskManifest } from '@portfolio/kernel';

  const manifest: BaseDiskManifest;
  export default manifest;
}

declare module 'virtual:profile' {
  const profile: {
    displayName: string;
    username: string;
    hostname: string;
    avatar: string;
    avatarUrl: string;
  };
  export default profile;
}
