import { useState } from 'react';
import { Switch, View } from 'react-native';
import { confirmDelete } from '../dialogs.ts';
import { createGoals, currentIndex, editGoal, KINDS, parseTarget, PERIODS, type Goal, type Kind } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { newId, useStore } from '../store.tsx';
import { useColors } from '../theme.ts';
import { BigButton, Body, Choices, Field, Labelled, LinkButton, Sheet } from './ui.tsx';

/** What the sheet starts from: an existing goal, or the period on screen for a new one. */
export type Draft = Goal | { kind: Kind; year: number; index: number };

export function GoalSheet({ draft, onClose }: { draft: Draft; onClose: (shown?: { kind: Kind; index: number }) => void }) {
  const goal = 'id' in draft ? draft : null;
  const { saveGoals, removeGoal, t } = useStore();
  const c = useColors();
  const [title, setTitle] = useState(goal?.title ?? '');
  const [amount, setAmount] = useState(goal?.target ? String(goal.target) : '');
  const [kind, setKind] = useState(draft.kind);
  const [index, setIndex] = useState(draft.index);
  const [repeat, setRepeat] = useState(false);
  const canRepeat = !goal && index < PERIODS[kind] - 1;

  const submit = () => {
    if (!title.trim()) return;
    const input = { title, kind, index, year: draft.year, target: parseTarget(amount) };
    if (goal) saveGoals(editGoal(goal, input));
    else saveGoals(...createGoals(input, repeat && canRepeat, newId, Date.now()));
    onClose({ kind, index });
  };

  return (
    <Sheet title={goal ? t.editGoal : t.newGoal} onClose={() => onClose()}>
      <Labelled label={t.title}>
        <Field value={title} onChangeText={setTitle} placeholder={t.titleHint} accessibilityLabel={t.title}
          maxLength={140} autoFocus={!goal} onSubmitEditing={submit} />
      </Labelled>
      <Labelled label={t.type}>
        <Choices options={KINDS.map(k => ({ value: k, label: t.kinds[k] }))} value={kind}
          onChange={k => { setKind(k); setIndex(k === draft.kind ? draft.index : currentIndex(k, draft.year, new Date())); }} />
      </Labelled>
      {PERIODS[kind] > 1 && (
        <Labelled label={t.period}>
          <Choices value={index} onChange={setIndex} columns={kind === 'month' ? 6 : 4}
            options={Array.from({ length: PERIODS[kind] }, (_, i) => ({ value: i, label: periodShort(t, kind, i), name: periodName(t, kind, i) }))} />
        </Labelled>
      )}
      <Labelled label={t.amount}>
        <Field value={amount} onChangeText={text => setAmount(text.replace(/\D/g, ''))} placeholder={t.amountHint}
          accessibilityLabel={t.amount} inputMode="numeric" maxLength={6} />
      </Labelled>
      {canRepeat && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Body style={{ flex: 1 }}>{t.repeat[kind]}</Body>
          <Switch value={repeat} onValueChange={setRepeat} accessibilityLabel={t.repeat[kind]} trackColor={{ true: c.red, false: c.pending }} thumbColor="#fff" />
        </View>
      )}
      <BigButton label={t.save} onPress={submit} disabled={!title.trim()} />
      {goal && (
        <LinkButton label={t.delete} color={c.danger} onPress={() => {
          if (confirmDelete(t.deleteQuestion, goal.title)) { removeGoal(goal.id); onClose(); }
        }} />
      )}
    </Sheet>
  );
}
