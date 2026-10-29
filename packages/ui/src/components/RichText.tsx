import { cx } from '../cx.ts';
import styles from './RichText.module.css';

/**
 * Renders HTML that was sanitized at build time (DOMPurify in @portfolio/content) or by the
 * caller. This is the only component allowed to inject HTML; never pass unsanitized input.
 */
export function RichText({ html, className }: { html: string; className?: string | undefined }) {
  return <div className={cx(styles.rich, className)} dangerouslySetInnerHTML={{ __html: html }} />;
}
