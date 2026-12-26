import { Text } from 'react-native';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';

/** Shown in the browser and hidden once the app runs from the home screen. */
export function InstallHint() {
  const { t } = useStore();
  const c = useColors();
  if (window.matchMedia('(display-mode: standalone)').matches) return null;
  return (
    <Text style={{ color: c.ink, backgroundColor: c.field, fontSize: 15, lineHeight: 21, padding: 14, borderRadius: 12, overflow: 'hidden' }}>
      {t.installHint}
    </Text>
  );
}
