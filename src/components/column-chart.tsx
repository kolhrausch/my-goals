import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Tally } from '../goals.ts';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';
import { Body } from './ui.tsx';

const PLOT = 120;

/** Stacked columns, completed below pending. Touching one spells out its numbers. */
export function ColumnChart({ columns, max }: { columns: { tick: string; name: string; tally: Tally }[]; max: number }) {
  const { t } = useStore();
  const c = useColors();
  const [selected, setSelected] = useState<number | null>(null);
  const picked = selected === null ? null : columns[selected];
  return (
    <View>
      <View style={{ flexDirection: 'row' }}>
        {columns.map(({ tick, name, tally: p }, i) => (
          <Pressable key={i} onPress={() => setSelected(selected === i ? null : i)} accessibilityRole="button"
            accessibilityLabel={t.periodSummary(name, p)} style={{ flex: 1, backgroundColor: selected === i ? c.field : 'transparent' }}>
            <View style={[styles.plot, { borderColor: c.ink }]}>
              {p.total > 0 && <Body bold maxFontSizeMultiplier={1} style={styles.small}>{p.done}/{p.total}</Body>}
              <View style={styles.bar}>
                {p.total > p.done && <View style={{ height: ((p.total - p.done) / max) * PLOT, backgroundColor: c.pending }} />}
                {p.done > 0 && <View style={{ height: (p.done / max) * PLOT, backgroundColor: c.red }} />}
              </View>
            </View>
            <Body maxFontSizeMultiplier={1} numberOfLines={1} style={[styles.small, { textAlign: 'center', paddingVertical: 5 }]}>{tick}</Body>
          </Pressable>
        ))}
      </View>
      {picked && <Body bold style={{ marginTop: 8 }}>{t.periodSummary(picked.name, picked.tally)}</Body>}
    </View>
  );
}

const styles = StyleSheet.create({
  plot: { height: PLOT + 24, justifyContent: 'flex-end', alignItems: 'center', borderBottomWidth: 3 },
  bar: { width: '68%', maxWidth: 24, gap: 2 },
  small: { fontSize: 13, lineHeight: 18 },
});
