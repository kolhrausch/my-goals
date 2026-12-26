import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Kind, Tally } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';

const PLOT = 130;

/** Stacked columns, completed below pending. Touching one spells out its numbers. */
export function PeriodChart({ kind, periods, max }: { kind: Kind; periods: Tally[]; max: number }) {
  const { t } = useStore();
  const c = useColors();
  const [selected, setSelected] = useState<number | null>(null);
  const block = (n: number, color: string, top: boolean) => n > 0 && (
    <View style={{ height: (n / max) * PLOT, backgroundColor: color, borderTopLeftRadius: top ? 4 : 0, borderTopRightRadius: top ? 4 : 0 }} />
  );
  return (
    <View>
      <View style={styles.row}>
        {periods.map((p, i) => (
          <Pressable key={i} onPress={() => setSelected(selected === i ? null : i)} accessibilityRole="button"
            accessibilityLabel={t.periodSummary(periodName(t, kind, i), p)}
            style={[styles.column, selected === i && { backgroundColor: c.field }]}>
            <View style={[styles.plot, { borderColor: c.soft }]}>
              {p.total > 0 && <Text maxFontSizeMultiplier={1} style={[styles.value, { color: c.ink }]}>{p.done}/{p.total}</Text>}
              <View style={styles.bar}>
                {block(p.total - p.done, c.pending, true)}
                {block(p.done, c.done, p.done === p.total)}
              </View>
            </View>
            <Text maxFontSizeMultiplier={1} numberOfLines={1} style={[styles.tick, { color: selected === i ? c.ink : c.soft }]}>
              {periodShort(t, kind, i)}
            </Text>
          </Pressable>
        ))}
      </View>
      {selected !== null && (
        <Text style={{ color: c.ink, fontSize: 16, marginTop: 10 }}>{t.periodSummary(periodName(t, kind, selected), periods[selected])}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  column: { flex: 1, borderRadius: 8 },
  plot: { height: PLOT + 26, justifyContent: 'flex-end', alignItems: 'center', borderBottomWidth: 1 },
  bar: { width: '62%', maxWidth: 24, gap: 2 },
  value: { fontSize: 12, marginBottom: 4 },
  tick: { fontSize: 12, textAlign: 'center', paddingVertical: 6 },
});
