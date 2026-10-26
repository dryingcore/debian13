import { KernelProvider } from './platform/kernel-provider.tsx';
import { programs } from './programs/catalog/index.ts';
import { useThemeApplier } from './platform/theme-applier.ts';

function Root() {
  useThemeApplier();
  return <div data-testid="session-root" />;
}

export function App() {
  return (
    <KernelProvider manifests={programs}>
      <Root />
    </KernelProvider>
  );
}
