import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store.tsx';
import { SEA, useColors } from '../theme.ts';

const ICONS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
};

export function Icon({ name, color, size = 22 }: { name: keyof typeof ICONS; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Sea-coloured bar with the screen title and, where it applies, the year. */
export function Header({ title, showYear = false }: { title: string; showYear?: boolean }) {
  const { top } = useSafeAreaInsets();
  const { year, setYear, t } = useStore();
  const step = (by: number, icon: 'left' | 'right', label: string) => (
    <Pressable style={styles.step} onPress={() => setYear(year + by)} accessibilityRole="button" accessibilityLabel={label}>
      <Icon name={icon} color="#fff" />
    </Pressable>
  );
  return (
    <View style={[styles.header, { paddingTop: top + 8 }]}>
      <Text style={styles.title} accessibilityRole="header">{title}</Text>
      {showYear && (
        <View style={styles.years}>
          {step(-1, 'left', t.previousYear)}
          <Text style={styles.year}>{year}</Text>
          {step(1, 'right', t.nextYear)}
        </View>
      )}
    </View>
  );
}

type Option<T> = { value: T; label: string; name?: string };

/** One choice out of a few, side by side. */
export function Segments<T extends string>({ options, value, onChange }: {
  options: Option<T>[]; value: T; onChange: (value: T) => void;
}) {
  const c = useColors();
  return (
    <View style={[styles.segments, { backgroundColor: c.field }]}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} style={[styles.segment, on && { backgroundColor: c.done }]}
            accessibilityRole="button" accessibilityState={{ selected: on }}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[styles.segmentText, { color: on ? c.onDone : c.ink }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Months or quarters in a grid that shows every choice at once. */
export function PeriodGrid({ options, value, onChange }: {
  options: Option<number>[]; value: number; onChange: (value: number) => void;
}) {
  const c = useColors();
  const columns = options.length > 4 ? 6 : 4;
  return (
    <View style={styles.grid}>
      {options.map(o => {
        const on = o.value === value;
        return (
          <View key={o.value} style={{ width: `${100 / columns}%`, padding: 3 }}>
            <Pressable onPress={() => onChange(o.value)} style={[styles.cell, { backgroundColor: on ? c.done : c.field }]}
              accessibilityRole="button" accessibilityLabel={o.name} accessibilityState={{ selected: on }}>
              <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.cellText, { color: on ? c.onDone : c.ink }]}>{o.label}</Text>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function PrimaryButton({ label, icon, onPress, disabled = false }: {
  label: string; icon?: ReactNode; onPress: () => void; disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.primary, { opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }]}>
      {icon}
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: SEA.deep, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingBottom: 10, minHeight: 58 },
  title: { color: '#fff', fontSize: 30, fontWeight: '700', flexShrink: 1 },
  years: { flexDirection: 'row', alignItems: 'center', marginRight: -10 },
  year: { color: '#fff', fontSize: 20, fontWeight: '600', minWidth: 52, textAlign: 'center' },
  step: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  segments: { flexDirection: 'row', borderRadius: 12, padding: 3 },
  segment: { flex: 1, minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  segmentText: { fontSize: 16, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -3 },
  cell: { minHeight: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontSize: 15, fontWeight: '500' },
  primary: { minHeight: 52, borderRadius: 14, backgroundColor: SEA.coral, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primaryText: { color: SEA.onCoral, fontSize: 17, fontWeight: '700' },
});
