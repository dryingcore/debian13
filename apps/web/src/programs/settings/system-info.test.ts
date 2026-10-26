import { createTranslator } from '@portfolio/i18n';
import { describe, expect, it } from 'vitest';
import { browserFamily, collectSystemInfo } from './system-info.ts';

const firefox = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0';
const chrome =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';
const edge = `${chrome} Edg/141.0.0.0`;
const safari =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

describe('collectSystemInfo', () => {
  it('describes the "hardware" of the visitor in the current language', () => {
    const info = collectSystemInfo(
      { userAgent: firefox, hardwareConcurrency: 8, language: 'pt-BR' },
      { width: 1920, height: 1080 },
      { version: '0.1.0', commit: 'abc1234' },
      createTranslator('pt-BR'),
    );
    expect(info).toContainEqual({
      label: 'Nome do sistema',
      value: 'Debian GNU/Linux 13 (trixie)',
    });
    expect(info).toContainEqual({ label: 'Processador', value: '8 núcleos' });
    expect(info).toContainEqual({ label: 'Memória', value: '—' });
    expect(info).toContainEqual({ label: 'Tela', value: '1920 × 1080' });
    expect(info).toContainEqual({ label: 'Navegador', value: 'Firefox' });
    expect(info).toContainEqual({ label: 'Versão do portfólio', value: '0.1.0 (abc1234)' });
  });

  it('reports device memory when the browser exposes it', () => {
    const info = collectSystemInfo(
      { userAgent: chrome, hardwareConcurrency: 1, language: 'en', deviceMemory: 8 },
      { width: 1, height: 1 },
      { version: '1', commit: 'dev' },
      createTranslator('en'),
    );
    expect(info).toContainEqual({ label: 'Memory', value: '8 GB' });
    expect(info).toContainEqual({ label: 'Processor', value: '1 core' });
  });
});

it('detects the browser family', () => {
  expect(browserFamily(firefox)).toBe('Firefox');
  expect(browserFamily(chrome)).toBe('Chrome');
  expect(browserFamily(edge)).toBe('Edge');
  expect(browserFamily(safari)).toBe('Safari');
  expect(browserFamily('curl/8')).toBeNull();
});
