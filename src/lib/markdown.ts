import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { mediaUrl } from './api';

marked.setOptions({ gfm: true, breaks: false });

/** Markdown → sanitised HTML. External links open in a new tab; images lazy-load. */
export function renderMarkdown(md: string): string {
  const html = marked.parse(md || '', { async: false }) as string;
  const clean = DOMPurify.sanitize(html, { ADD_ATTR: ['target', 'rel', 'loading'] });
  const doc = new DOMParser().parseFromString(clean, 'text/html');
  doc.querySelectorAll('a[href^="http"]').forEach((a) => {
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener noreferrer');
  });
  doc.querySelectorAll('img').forEach((img) => {
    img.setAttribute('loading', 'lazy');
    img.setAttribute('src', mediaUrl(img.getAttribute('src') || ''));
  });
  return doc.body.innerHTML;
}
