import { KernelProvider } from './platform/kernel-provider.tsx';
import { programs } from './programs/catalog/index.ts';
import { SessionRoot } from './shell/session/SessionRoot.tsx';
import { useThemeApplier } from './platform/theme-applier.ts';

function Root() {
  useThemeApplier();
  return <SessionRoot />;
}

export function App() {
  return (
    <KernelProvider manifests={programs}>
      <Root />
    </KernelProvider>
  );
}
