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
    title: { 'pt-BR': string; en: string };
    location: string;
    email: string;
    links: { linkedin: string; github: string };
  };
  export default profile;
}

declare module 'virtual:portfolio' {
  import type { Portfolio } from '@portfolio/content';

  const portfolio: Portfolio;
  export default portfolio;
}
