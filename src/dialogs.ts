// React Native's Alert does nothing on the web, so these use the browser's own dialogs.

export const showError = (message: string) => window.alert(message);

export const confirmDelete = (question: string, title: string) => window.confirm(`${question}\n\n${title}`);
