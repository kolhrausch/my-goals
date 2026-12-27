import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { GoalSheet, type Draft } from '../components/goal-sheet.tsx';
import { BigButton, Body, Checkbox, Choices, Display, Header, Icon, Screen, YearSwitch } from '../components/ui.tsx';
import { currentIndex, inPeriod, KINDS, PERIODS, setCurrent, setDone, type Goal, type Kind } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';

export default function GoalsScreen() {
  const { goals, year, t } = useStore();
  const c = useColors();
  const [kind, setKind] = useState<Kind>('month');
  const [picked, setPicked] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const index = picked ?? currentIndex(kind, year, new Date());
  const shown = inPeriod(goals, kind, year, index).sort((a, b) => a.createdAt - b.createdAt);

  return (
    <Screen header={<Header title={t.goals}><YearSwitch /></Header>}>
      <View style={{ gap: 12 }}>
        <Choices options={KINDS.map(k => ({ value: k, label: t.kinds[k] }))} value={kind} onChange={k => { setKind(k); setPicked(null); }} />
        {PERIODS[kind] > 1 && (
          <Choices value={index} onChange={setPicked} columns={kind === 'month' ? 6 : 4}
            options={Array.from({ length: PERIODS[kind] }, (_, i) => ({ value: i, label: periodShort(t, kind, i), name: periodName(t, kind, i) }))} />
        )}
      </View>
      <View>
        {/* Twelve months, twelve rounds: the length of a title fight. */}
        {kind === 'month' && <Display size={20} style={{ color: c.danger }}>{t.round(index + 1)}</Display>}
        <Display size={34}>{t.goalsFor(periodName(t, kind, index), year)}</Display>
        {shown.length === 0 && <Body style={{ color: c.soft, paddingVertical: 10 }}>{t.empty}</Body>}
        {shown.map(goal => <GoalRow key={goal.id} goal={goal} onEdit={() => setDraft(goal)} />)}
      </View>
      <BigButton label={t.addGoal} plus onPress={() => setDraft({ kind, year, index })} />
      {draft && (
        <GoalSheet draft={draft} onClose={saved => {
          setDraft(null);
          if (saved) { setKind(saved.kind); setPicked(saved.index); }
        }} />
      )}
    </Screen>
  );
}

function GoalRow({ goal, onEdit }: { goal: Goal; onEdit: () => void }) {
  const { saveGoals, t } = useStore();
  const c = useColors();
  const step = (by: 1 | -1, icon: 'plus' | 'minus', label: string, disabled: boolean) => (
    <Pressable onPress={() => saveGoals(setCurrent(goal, goal.current + by))} disabled={disabled} accessibilityRole="button"
      accessibilityLabel={`${label}: ${goal.title}`} style={[styles.step, { borderColor: c.ink, opacity: disabled ? 0.35 : 1 }]}>
      <Icon name={icon} color={c.ink} size={18} />
    </Pressable>
  );
  return (
    <View style={[styles.row, { borderColor: c.line }]}>
      <Checkbox checked={goal.done} label={goal.title} onPress={() => saveGoals(setDone(goal, !goal.done))} />
      <View style={{ flex: 1 }}>
        <Pressable onPress={onEdit} style={styles.titleArea} accessibilityRole="button" accessibilityLabel={`${t.editGoal}: ${goal.title}`}>
          <Body style={[{ flex: 1, fontSize: 19 }, goal.done && { color: c.soft, textDecorationLine: 'line-through' }]}>{goal.title}</Body>
          <Icon name="right" color={c.soft} size={14} />
        </Pressable>
        {goal.target !== null && (
          <View style={styles.count}>
            {step(-1, 'minus', t.decrease, goal.current <= 0)}
            <Display size={20} style={{ minWidth: 86, textAlign: 'center' }}>{t.count(goal.current, goal.target)}</Display>
            {step(1, 'plus', t.increase, goal.current >= goal.target)}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderBottomWidth: 2, paddingVertical: 2 },
  titleArea: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  count: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingBottom: 10 },
  step: { width: 46, height: 46, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
});
