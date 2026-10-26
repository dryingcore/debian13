# Como escrever um teste E2E

1. Crie `e2e/specs/<area>.spec.ts` importando `test` e `expect` de `../fixtures.ts`.
2. Use a fixture `os` (`OsPage`) para abrir o SO:
   - `await os.goto()` — pula o boot (padrão) e vai direto ao desktop;
   - `await os.goto({ bootSkip: false })` — começa pelo GRUB;
   - `await os.goto({ open: 'files', path: '/home/gabriel/Pictures' })` — link direto.
3. Interaja por **papéis e nomes acessíveis** (`getByRole('button', { name: 'Fechar' })`) ou por `data-testid` quando não houver papel adequado. Se um elemento não é encontrável por papel, isso costuma ser um problema de acessibilidade.
4. Agrupe ações repetidas em um Page Object em `e2e/pages/` (ex.: `DesktopPage`, `FilesPage`).
5. Marque com `@mobile`/`@desktop` no título quando o teste só fizer sentido em um formato.
6. Para outro idioma: `test.use({ locale: 'en-US' })`.

```ts
import { expect, test } from '../fixtures.ts';

test('opens Files from the dock @desktop', async ({ os, page }) => {
  await os.goto();
  await os.waitForDesktop();
  await page.getByTestId('dock-item-files').click();
  await expect(page.getByRole('dialog', { name: 'Arquivos' })).toBeVisible();
});
```
