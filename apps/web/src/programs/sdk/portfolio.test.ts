import { describe, expect, it } from 'vitest';
import { portfolioFor } from './portfolio.ts';

describe('portfolioFor', () => {
  it('returns the localized portfolio and public profile', () => {
    const en = portfolioFor({ locale: 'en', home: '/home/gabriel' });
    expect(en.profile.title).toBe('Software Engineer | Backend & Full Stack');
    expect(en.projects.length).toBe(7);
    expect(portfolioFor({ locale: 'pt-BR', home: '/home/gabriel' }).profile.title).toBe(
      'Engenheiro de Software | Backend & Full Stack',
    );
  });

  it('points to the CV only when it was bundled', () => {
    const { cvAvailable, cvPath } = portfolioFor({ locale: 'en', home: '/home/gabriel' });
    expect(cvPath).toBe(cvAvailable ? '/home/gabriel/Documents/Gabriel_Rocha_CV.pdf' : null);
  });
});
