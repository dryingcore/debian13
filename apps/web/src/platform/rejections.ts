import type { Translator } from '@portfolio/i18n';
import { isVfsError, type Kernel, type NotificationInput } from '@portfolio/kernel';

/** User-facing notification for an unhandled VFS failure (storage full, missing file…); null otherwise. */
export function notificationForRejection(reason: unknown, t: Translator): NotificationInput | null {
  if (!isVfsError(reason)) return null;
  return {
    title: t('shell.storageError'),
    body: t(`vfs.errors.${reason.code}`),
    icon: 'dialog-warning-symbolic',
  };
}

/**
 * Fire-and-forget calls (`void kernel.…`) must not fail silently: surface their VFS errors as
 * notifications. Returns the unsubscribe function.
 */
export function reportUnhandledRejections(
  kernel: Kernel,
  translator: () => Translator,
): () => void {
  const onRejection = (event: PromiseRejectionEvent) => {
    const notification = notificationForRejection(event.reason, translator());
    if (!notification) return;
    event.preventDefault();
    kernel.notifications.post(notification);
  };
  window.addEventListener('unhandledrejection', onRejection);
  return () => {
    window.removeEventListener('unhandledrejection', onRejection);
  };
}
