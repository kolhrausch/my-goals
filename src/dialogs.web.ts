// React Native's Alert does nothing on the web.
import type { Strings } from './i18n.ts';

export const showError = (message: string) => window.alert(message);

export function confirmDelete(t: Strings, title: string, onConfirm: () => void) {
  if (window.confirm(`${t.deleteQuestion}\n\n${title}`)) onConfirm();
}
