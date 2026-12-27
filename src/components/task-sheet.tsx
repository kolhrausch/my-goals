import { createElement, useState } from 'react';
import { View } from 'react-native';
import { confirmDelete } from '../dialogs.ts';
import { newId, useStore } from '../store.tsx';
import { EVERY_DAY, type Task } from '../tasks.ts';
import { FONT, useColors } from '../theme.ts';
import { BigButton, Body, Choices, Field, Labelled, LinkButton, Sheet } from './ui.tsx';

/** Creates a task, or edits the one given. `day` is the day on screen. */
export function TaskSheet({ task, day, onClose }: { task: Task | null; day: string; onClose: () => void }) {
  const { saveTask, removeTask, t } = useStore();
  const c = useColors();
  const [title, setTitle] = useState(task?.title ?? '');
  const [daily, setDaily] = useState(!task || task.days.length === 7);
  const [days, setDays] = useState(task && task.days.length < 7 ? task.days : []);
  const [time, setTime] = useState(task?.time ?? '');
  const valid = title.trim() !== '' && (daily || days.length > 0);

  const submit = () => {
    if (!valid) return;
    saveTask({
      id: task?.id ?? newId(),
      title: title.trim(),
      days: daily ? EVERY_DAY : [...days].sort(),
      time: time || null,
      start: task?.start ?? day,
      createdAt: task?.createdAt ?? Date.now(),
    });
    onClose();
  };

  return (
    <Sheet title={task ? t.editTask : t.newTask} onClose={onClose}>
      <Labelled label={t.task}>
        <Field value={title} onChangeText={setTitle} placeholder={t.taskHint} accessibilityLabel={t.task}
          maxLength={140} autoFocus={!task} onSubmitEditing={submit} />
      </Labelled>
      <Labelled label={t.repeats}>
        <Choices value={daily ? 'all' : 'some'} onChange={v => setDaily(v === 'all')}
          options={[{ value: 'all', label: t.everyDay }, { value: 'some', label: t.someDays }]} />
        {!daily && (
          <Choices value={days} onChange={d => setDays(days.includes(d) ? days.filter(x => x !== d) : [...days, d])}
            options={t.weekdays.map((name, i) => ({ value: i, label: name.slice(0, 3), name }))} />
        )}
      </Labelled>
      <Labelled label={t.time}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          {/* The browser's own time field opens the iPhone time wheel. */}
          {createElement('input', {
            type: 'time', value: time, 'aria-label': t.time,
            onChange: (e: { target: { value: string } }) => setTime(e.target.value),
            style: {
              height: 52, minWidth: 140, boxSizing: 'border-box', border: `2px solid ${c.line}`, borderRadius: 0, padding: '0 12px',
              background: c.field, color: c.ink, font: `18px ${FONT.text}`, appearance: 'none', colorScheme: 'light dark',
            },
          })}
          {time !== '' && <LinkButton label={t.noTime} onPress={() => setTime('')} />}
        </View>
        <Body style={{ color: c.soft, fontSize: 16, lineHeight: 21 }}>{t.timeNote}</Body>
      </Labelled>
      <BigButton label={t.save} onPress={submit} disabled={!valid} />
      {task && (
        <LinkButton label={t.deleteTask} color={c.danger} onPress={() => {
          if (confirmDelete(t.deleteTaskQuestion, task.title)) { removeTask(task.id); onClose(); }
        }} />
      )}
    </Sheet>
  );
}
