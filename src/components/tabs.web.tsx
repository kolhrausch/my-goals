import { Tabs as RouterTabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';

const ICONS = {
  goals: 'M4 6.5l1.8 1.8L9 5M4 16.5l1.8 1.8L9 15M13 7h7M13 17h7',
  progress: 'M5 20v-8M12 20V4M19 20v-12',
  settings: 'M4 8h9M19 8h1M4 16h1M11 16h9M16 5v6M8 13v6',
};

/** Bottom tab bar for the home screen web app. The native app uses the system's own. */
export function Tabs() {
  const { t } = useStore();
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <RouterTabs style={{ flex: 1 }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList style={[styles.bar, { backgroundColor: c.bg, borderColor: c.line, paddingBottom: Math.max(bottom - 8, 4) }]}>
        <TabTrigger name="index" href="/" asChild><TabButton icon="goals" label={t.goals} /></TabTrigger>
        <TabTrigger name="progress" href="/progress" asChild><TabButton icon="progress" label={t.progress} /></TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild><TabButton icon="settings" label={t.settings} /></TabTrigger>
      </TabList>
    </RouterTabs>
  );
}

function TabButton({ icon, label, isFocused = false, ...props }: Omit<TabTriggerSlotProps, 'ref'> & { icon: keyof typeof ICONS; label: string }) {
  const c = useColors();
  const color = isFocused ? c.done : c.soft;
  return (
    <Pressable {...props} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: isFocused }}>
      <Svg width={26} height={26} viewBox="0 0 24 24" fill="none">
        <Path d={ICONS[icon]} stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
      <Text maxFontSizeMultiplier={1.2} style={{ color, fontSize: 12, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 4 },
  tab: { flex: 1, minHeight: 50, alignItems: 'center', justifyContent: 'center', gap: 1 },
});
