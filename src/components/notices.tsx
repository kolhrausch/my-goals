import { View } from 'react-native';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';
import { applyUpdate, useUpdateReady } from '../updates.ts';
import { BigButton, Body } from './ui.tsx';

/** How to install, while in the browser, and a button when a new version is ready. */
export function Notices() {
  const { t } = useStore();
  const c = useColors();
  const updateReady = useUpdateReady();
  const installed = window.matchMedia('(display-mode: standalone)').matches;
  const box = { padding: 14, gap: 12, backgroundColor: c.field, borderWidth: 2, borderColor: c.line };
  return (
    <>
      {updateReady && <View style={box}><Body>{t.updateReady}</Body><BigButton label={t.update} onPress={applyUpdate} /></View>}
      {!installed && <View style={box}><Body>{t.installHint}</Body></View>}
    </>
  );
}
