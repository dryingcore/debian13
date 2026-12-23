import react from '@vitejs/plugin-react';
import { contentPlugin } from '@portfolio/content';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const { version } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { version: string };

const httpsPort = Number(process.env['HTTPS_PORT'] ?? 443);

export default defineConfig({
  plugins: [react(), contentPlugin()],
  define: {
    'import.meta.env.VITE_COMMIT': JSON.stringify(process.env['GIT_COMMIT'] ?? 'dev'),
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: ['os.localhost', 'localhost'],
    // The browser reaches HMR through Caddy (wss://os.localhost), not the container port.
    ws: { clientPort: httpsPort, protocol: 'wss', host: 'os.localhost' },
  },
});
