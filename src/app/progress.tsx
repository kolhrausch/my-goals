import { StyleSheet, View } from 'react-native';
import { ColumnChart } from '../components/column-chart.tsx';
import { Glove } from '../components/glove.tsx';
import { Body, Display, Header, Screen, YearSwitch } from '../components/ui.tsx';
import { KINDS, summarize, type Kind } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { useStore } from '../store.tsx';
import { dayTally, lastSevenDays, parseDay, streak } from '../tasks.ts';
import { useColors } from '../theme.ts';

export default function ProgressScreen() {
  const { goals, tasks, done, today, year, t } = useStore();
  const c = useColors();
  const sum = summarize(goals, year);
  const run = streak(tasks, done, today);
  const week = lastSevenDays(today).map(day => {
    const name = t.weekdays[parseDay(day).getDay()];
    return { tick: name.slice(0, 3), name, tally: dayTally(tasks, done, day) };
  });
  const periods = (kind: Kind) => sum.kinds[kind].periods.map((tally, i) => ({ tick: periodShort(t, kind, i), name: periodName(t, kind, i), tally }));
  const months = periods('month');
  const quarters = periods('quarter');
  // One scale for both goal charts, so their column heights can be compared.
  const goalMax = Math.max(1, ...[...months, ...quarters].map(p => p.tally.total));

  return (
    <Screen header={<Header title={t.progress}><YearSwitch /></Header>}>
      <View>
        <View style={styles.hero}>
          <Display size={sum.pct === 100 ? 116 : 140} maxFontSizeMultiplier={1} style={{ lineHeight: 172 }}>{sum.pct}%</Display>
          <View style={styles.glove}><Glove size={150} tilt={-14} /></View>
        </View>
        <Body bold style={{ fontSize: 20 }}>{t.yearSummary(sum, year)}</Body>
      </View>
      <View style={{ gap: 14 }}>
        {KINDS.map(kind => {
          const k = sum.kinds[kind];
          return (
            <View key={kind} style={{ gap: 4 }}>
              <View style={styles.meterLabel}>
                <Display size={20}>{t.kinds[kind]}</Display>
                <Body bold>{k.total ? `${t.count(k.done, k.total)} · ${k.pct}%` : t.noGoals}</Body>
              </View>
              <View style={{ height: 16, backgroundColor: c.pending }}><View style={{ height: 16, width: `${k.pct}%`, backgroundColor: c.red }} /></View>
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        <Key color={c.red} label={t.completed} />
        <Key color={c.pending} label={t.pending} />
      </View>
      <View>
        <Display size={24}>{t.weekChart}</Display>
        {run > 0 && <Body bold>{run} {t.streak(run)}</Body>}
        <ColumnChart columns={week} max={Math.max(1, ...week.map(p => p.tally.total))} />
      </View>
      <View>
        <Display size={24}>{t.monthlyChart}</Display>
        <ColumnChart columns={months} max={goalMax} />
      </View>
      <View>
        <Display size={24}>{t.quarterlyChart}</Display>
        <ColumnChart columns={quarters} max={goalMax} />
      </View>
    </Screen>
  );
}

function Key({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ width: 14, height: 14, backgroundColor: color }} />
      <Body style={{ fontSize: 16 }}>{label}</Body>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glove: { marginRight: -22, marginLeft: -20 },
  meterLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  legend: { flexDirection: 'row', gap: 20 },
});
