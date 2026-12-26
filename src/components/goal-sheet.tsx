import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { confirmDelete } from '../dialogs';
import { createGoals, currentIndex, editGoal, KINDS, parseTarget, PERIODS, type Goal, type Kind } from '../goals.ts';
import { periodName, periodShort } from '../i18n.ts';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';
import { PeriodGrid, PrimaryButton, Segments } from './controls.tsx';

/** What the sheet starts from: an existing goal, or the period on screen for a new one. */
export type Draft = Goal | { kind: Kind; year: number; index: number };

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export function GoalSheet({ draft, onClose }: { draft: Draft; onClose: (shown?: { kind: Kind; index: number }) => void }) {
  const goal = 'id' in draft ? draft : null;
  const { save, remove, t } = useStore();
  const c = useColors();
  // A native sheet starts below the status bar. In the home screen web app it covers the whole screen.
  const insets = useSafeAreaInsets();
  const top = Platform.OS === 'web' ? insets.top : 0;
  const [title, setTitle] = useState(goal?.title ?? '');
  const [amount, setAmount] = useState(goal?.target ? String(goal.target) : '');
  const [kind, setKind] = useState(draft.kind);
  const [index, setIndex] = useState(draft.index);
  const [repeat, setRepeat] = useState(false);
  const canRepeat = !goal && index < PERIODS[kind] - 1;

  const submit = () => {
    if (!title.trim()) return;
    const input = { title, kind, index, year: draft.year, target: parseTarget(amount) };
    if (goal) save(editGoal(goal, input));
    else save(...createGoals(input, repeat && canRepeat, newId, Date.now()));
    onClose({ kind, index });
  };

  const askDelete = () => {
    if (!goal) return;
    confirmDelete(t, goal.title, () => { remove(goal.id); onClose(); });
  };

  const field = [styles.input, { color: c.ink, backgroundColor: c.field }];
  const label = [styles.label, { color: c.soft }];

  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={() => onClose()}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={[styles.bar, { borderColor: c.line, paddingTop: top + 10 }]}>
          <Text style={[styles.heading, { color: c.ink }]} accessibilityRole="header">{goal ? t.editGoal : t.newGoal}</Text>
          <Pressable onPress={() => onClose()} style={styles.link} accessibilityRole="button">
            <Text style={{ color: c.done, fontSize: 17 }}>{t.cancel}</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View>
            <Text style={label}>{t.title}</Text>
            <TextInput style={field} value={title} onChangeText={setTitle} placeholder={t.titleHint} placeholderTextColor={c.soft}
              accessibilityLabel={t.title} maxLength={140} autoFocus={!goal} returnKeyType="done" onSubmitEditing={submit} />
          </View>
          <View>
            <Text style={label}>{t.type}</Text>
            <Segments options={KINDS.map(k => ({ value: k, label: t.kinds[k] }))} value={kind}
              onChange={k => { setKind(k); setIndex(k === draft.kind ? draft.index : currentIndex(k, draft.year, new Date())); }} />
          </View>
          {PERIODS[kind] > 1 && (
            <View>
              <Text style={label}>{t.period}</Text>
              <PeriodGrid value={index} onChange={setIndex} options={Array.from({ length: PERIODS[kind] }, (_, i) => (
                { value: i, label: periodShort(t, kind, i), name: periodName(t, kind, i) }))} />
            </View>
          )}
          <View>
            <Text style={label}>{t.amount}</Text>
            <TextInput style={field} value={amount} onChangeText={text => setAmount(text.replace(/\D/g, ''))} placeholder={t.amountHint}
              placeholderTextColor={c.soft} accessibilityLabel={t.amount} keyboardType="number-pad" maxLength={6} />
          </View>
          {canRepeat && (
            <View style={styles.switchRow}>
              <Text style={{ color: c.ink, fontSize: 16, flex: 1 }}>{t.repeat[kind]}</Text>
              <Switch value={repeat} onValueChange={setRepeat} accessibilityLabel={t.repeat[kind]} trackColor={{ true: c.done }} />
            </View>
          )}
          <PrimaryButton label={t.save} onPress={submit} disabled={!title.trim()} />
          {goal && (
            <Pressable onPress={askDelete} style={[styles.link, { alignSelf: 'center' }]} accessibilityRole="button">
              <Text style={{ color: c.danger, fontSize: 17 }}>{t.delete}</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  heading: { fontSize: 22, fontWeight: '700' },
  link: { minHeight: 44, justifyContent: 'center' },
  body: { padding: 20, gap: 24, paddingBottom: 60 },
  label: { fontSize: 15, marginBottom: 8 },
  input: { minHeight: 50, borderRadius: 12, paddingHorizontal: 14, fontSize: 17 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
});
