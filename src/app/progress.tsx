import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Header } from '../components/controls.tsx';
import { PeriodChart } from '../components/period-chart.tsx';
import { KINDS, summarize } from '../goals.ts';
import { useStore } from '../store.tsx';
import { SEA, useColors } from '../theme.ts';

const WAVE = 'M0 22C100 2 200 2 300 22S500 42 600 22S800 2 900 22S1100 42 1200 22V41H0Z';

export default function ProgressScreen() {
  const { goals, year, t } = useStore();
  const c = useColors();
  const sum = summarize(goals, year);
  // One scale for both charts, so their column heights can be compared.
  const max = Math.max(1, ...sum.kinds.month.periods.map(p => p.total), ...sum.kinds.quarter.periods.map(p => p.total));
  const heading = [styles.heading, { color: c.ink }];

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t.progress} showYear />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.overscroll} />
        <View style={styles.sea}>
          {/* The water rises with the share of goals completed. */}
          <View style={[styles.water, { height: `${sum.pct}%` }]}>
            <Svg style={styles.wave} width="100%" height={24} viewBox="0 0 1200 40" preserveAspectRatio="none">
              <Path d={WAVE} fill={SEA.water} />
            </Svg>
          </View>
          <Text style={styles.pct} maxFontSizeMultiplier={1.1} adjustsFontSizeToFit numberOfLines={1}>{sum.pct}%</Text>
          <Text style={styles.lead}>{t.yearSummary(sum, year)}</Text>
          <View style={{ gap: 16, marginTop: 28 }}>
            {KINDS.map(kind => {
              const k = sum.kinds[kind];
              return (
                <View key={kind} accessible>
                  <View style={styles.meterLabel}>
                    <Text style={[styles.meterText, { fontWeight: '600' }]}>{t.kinds[kind]}</Text>
                    <Text style={styles.meterText}>{k.total ? `${t.count(k.done, k.total)} · ${k.pct}%` : t.noGoals}</Text>
                  </View>
                  <View style={styles.track}><View style={[styles.fill, { width: `${k.pct}%` }]} /></View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={{ padding: 20, gap: 36, paddingTop: 28 }}>
          <View>
            <Text style={heading} accessibilityRole="header">{t.monthlyChart}</Text>
            <View style={styles.legend}>
              <Key color={c.done} label={t.completed} />
              <Key color={c.pending} label={t.pending} />
            </View>
            <PeriodChart kind="month" periods={sum.kinds.month.periods} max={max} />
          </View>
          <View>
            <Text style={heading} accessibilityRole="header">{t.quarterlyChart}</Text>
            <PeriodChart kind="quarter" periods={sum.kinds.quarter.periods} max={max} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function Key({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 11, height: 11, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ color: useColors().soft, fontSize: 14 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overscroll: { position: 'absolute', top: -600, left: 0, right: 0, height: 601, backgroundColor: SEA.deep },
  sea: { backgroundColor: SEA.deep, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, overflow: 'hidden' },
  water: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: SEA.water },
  wave: { position: 'absolute', left: 0, right: 0, top: -23 },
  pct: { color: '#fff', fontSize: 104, lineHeight: 112, fontWeight: '800', letterSpacing: -3 },
  lead: { color: '#fff', fontSize: 18, marginTop: 4 },
  meterLabel: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 6 },
  meterText: { color: '#fff', fontSize: 16 },
  track: { height: 10, borderRadius: 5, backgroundColor: SEA.track, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: SEA.coral },
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 6 },
  legend: { flexDirection: 'row', gap: 16, marginBottom: 6 },
});
