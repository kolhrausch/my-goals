import { Alert } from 'react-native';
import type { Strings } from './i18n.ts';

export const showError = (message: string) => Alert.alert(message);

export function confirmDelete(t: Strings, title: string, onConfirm: () => void) {
  Alert.alert(t.deleteQuestion, title, [
    { text: t.cancel, style: 'cancel' },
    { text: t.deleteConfirm, style: 'destructive', onPress: onConfirm },
  ]);
}
