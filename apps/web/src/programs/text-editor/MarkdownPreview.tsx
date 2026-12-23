import { RichText } from '@portfolio/ui';
import { useEffect, useState } from 'react';

/** Renders Markdown typed by the visitor; sanitized with DOMPurify before injection. */
export function MarkdownPreview({ markdown }: { markdown: string }) {
  const [html, setHtml] = useState('');
  useEffect(() => {
    let active = true;
    void Promise.all([import('marked'), import('dompurify')]).then(
      ([{ marked }, { default: DOMPurify }]) => {
        if (active) setHtml(DOMPurify.sanitize(marked.parse(markdown, { async: false })));
      },
    );
    return () => {
      active = false;
    };
  }, [markdown]);
  return <RichText html={html} />;
}
