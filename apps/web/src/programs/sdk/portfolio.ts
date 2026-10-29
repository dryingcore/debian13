import type { PortfolioLocale } from '@portfolio/content';
import portfolio from 'virtual:portfolio';
import profile from 'virtual:profile';
import type { ProgramContext } from './types.ts';

export interface PublicProfile {
  displayName: string;
  /** Localized job title. */
  title: string;
  location: string;
  email: string;
  links: { linkedin: string; github: string };
  avatarUrl: string;
}

export interface LocalizedPortfolio extends PortfolioLocale {
  profile: PublicProfile;
  cvAvailable: boolean;
  /** VFS path of the CV, or null when the private PDF was not bundled. */
  cvPath: string | null;
}

export const CV_FILE_NAME = 'Gabriel_Rocha_CV.pdf';

/** Portfolio content (built at compile time) in the program's language. */
export function portfolioFor(ctx: Pick<ProgramContext, 'locale' | 'home'>): LocalizedPortfolio {
  return {
    ...portfolio.locales[ctx.locale],
    profile: {
      displayName: profile.displayName,
      title: profile.title[ctx.locale],
      location: profile.location,
      email: profile.email,
      links: profile.links,
      avatarUrl: profile.avatarUrl,
    },
    cvAvailable: portfolio.cvAvailable,
    cvPath: portfolio.cvAvailable ? `${ctx.home}/Documents/${CV_FILE_NAME}` : null,
  };
}

/** Hook-style alias: content is static, it only changes with `ctx.locale`. */
export const usePortfolio = portfolioFor;
