import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header, Icon, PeriodGrid, PrimaryButton, Segments } from '../components/controls.tsx';
import { GoalSheet, type Draft } from '../components/goal-sheet.tsx';
import { InstallHint } from '../components/install-hint';
import { currentIndex, inPeriod, KINDS, PERIODS, setCurrent, setDone, type Goal, type Kind } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { useStore } from '../store.tsx';
import { SEA, useColors } from '../theme.ts';

export default function GoalsScreen() {
  const { goals, year, t } = useStore();
  const c = useColors();
  const [kind, setKind] = useState<Kind>('month');
  const [picked, setPicked] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const index = picked ?? currentIndex(kind, year, new Date());

  const shown = inPeriod(goals, kind, year, index).sort((a, b) => a.createdAt - b.createdAt);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t.goals} showYear />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.body}>
        <InstallHint />
        <Segments options={KINDS.map(k => ({ value: k, label: t.kinds[k] }))} value={kind}
          onChange={k => { setKind(k); setPicked(null); }} />
        {PERIODS[kind] > 1 && (
          <PeriodGrid value={index} onChange={setPicked} options={Array.from({ length: PERIODS[kind] }, (_, i) => (
            { value: i, label: periodShort(t, kind, i), name: periodName(t, kind, i) }))} />
        )}
        <View>
          <Text style={[styles.heading, { color: c.ink }]} accessibilityRole="header">
            {t.goalsFor(periodName(t, kind, index), year)}
          </Text>
          {shown.length === 0 && <Text style={{ color: c.soft, fontSize: 16, paddingVertical: 12 }}>{t.empty}</Text>}
          {shown.map(goal => <GoalRow key={goal.id} goal={goal} onEdit={() => setDraft(goal)} />)}
        </View>
        <PrimaryButton label={t.addGoal} icon={<Icon name="plus" color={SEA.onCoral} />} onPress={() => setDraft({ kind, year, index })} />
      </ScrollView>
      {draft && (
        <GoalSheet draft={draft} onClose={saved => {
          setDraft(null);
          if (saved) { setKind(saved.kind); setPicked(saved.index); }
        }} />
      )}
    </View>
  );
}

function GoalRow({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const { save, t } = useStore();
  const c = useColors();
  const step = (by: 1 | -1, icon: 'plus' | 'minus', label: string, disabled: boolean) => (
    <Pressable onPress={() => save(setCurrent(goal, goal.current + by))} disabled={disabled} accessibilityRole="button"
      accessibilityLabel={`${label}: ${goal.title}`} style={[styles.step, { backgroundColor: c.field, opacity: disabled ? 0.4 : 1 }]}>
      <Icon name={icon} color={c.ink} size={18} />
    </Pressable>
  );
  return (
    <View style={[styles.row, { borderColor: c.line }]}>
      <Pressable onPress={() => save(setDone(goal, !goal.done))} style={styles.checkArea} accessibilityRole="checkbox"
        accessibilityLabel={goal.title} accessibilityState={{ checked: goal.done }}>
        <View style={[styles.check, { borderColor: goal.done ? c.done : c.soft, backgroundColor: goal.done ? c.done : 'transparent' }]}>
          {goal.done && <Icon name="check" color={c.onDone} size={20} />}
        </View>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Pressable onPress={onEdit} style={styles.titleArea} accessibilityRole="button" accessibilityLabel={`${t.editGoal}: ${goal.title}`}>
          <Text style={{ flex: 1, fontSize: 17, color: goal.done ? c.soft : c.ink, textDecorationLine: goal.done ? 'line-through' : 'none' }}>
            {goal.title}
          </Text>
          <Icon name="right" color={c.soft} size={16} />
        </Pressable>
        {goal.target !== null && (
          <View style={styles.count}>
            {step(-1, 'minus', t.decrease, goal.current <= 0)}
            <Text style={[styles.countText, { color: c.ink }]}>{t.count(goal.current, goal.target)}</Text>
            {step(1, 'plus', t.increase, goal.current >= goal.target)}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 20, paddingBottom: 140 },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  row: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 6 },
  checkArea: { width: 48, minHeight: 48, justifyContent: 'center' },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  titleArea: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 8 },
  countText: { fontSize: 16, minWidth: 76, textAlign: 'center', fontVariant: ['tabular-nums'] },
  step: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
