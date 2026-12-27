import { Tabs as RouterTabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet } from 'react-native';
import { useStore } from '../store.tsx';
import { POSTER, SAFE_BOTTOM } from '../theme.ts';
import { Display } from './ui.tsx';

export function Tabs() {
  const { t } = useStore();
  return (
    <RouterTabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList style={[styles.bar, { paddingBottom: SAFE_BOTTOM }]}>
        <TabTrigger name="index" href="/" asChild><Tab label={t.today} /></TabTrigger>
        <TabTrigger name="goals" href="/goals" asChild><Tab label={t.goals} /></TabTrigger>
        <TabTrigger name="progress" href="/progress" asChild><Tab label={t.progress} /></TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild><Tab label={t.settings} /></TabTrigger>
      </TabList>
    </RouterTabs>
  );
}

function Tab({ label, isFocused = false, ...props }: Omit<TabTriggerSlotProps, 'ref'> & { label: string }) {
  return (
    <Pressable {...props} accessibilityRole="tab" aria-selected={isFocused}
      style={[styles.tab, { borderColor: isFocused ? POSTER.red : 'transparent' }]}>
      <Display size={18} numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: isFocused ? POSTER.card : '#c9bb95' }}>{label}</Display>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: POSTER.ink },
  tab: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', borderTopWidth: 5 },
});
