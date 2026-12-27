import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Glove } from '../components/glove.tsx';
import { Notices } from '../components/notices.tsx';
import { TaskSheet } from '../components/task-sheet.tsx';
import { BigButton, Body, Checkbox, Display, Header, Icon, Screen } from '../components/ui.tsx';
import { useStore } from '../store.tsx';
import { addDays, dayTally, doneKey, lastSevenDays, parseDay, streak, tasksOn, type Task } from '../tasks.ts';
import { POSTER, useColors } from '../theme.ts';

/** Written the way the phone shows time, 12 or 24 hours. */
function clock(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function TodayScreen() {
  const { tasks, done, toggleDone, today, t } = useStore();
  const c = useColors();
  const [picked, setPicked] = useState<string | null>(null);
  const [sheet, setSheet] = useState<{ task: Task | null } | null>(null);
  const days = lastSevenDays(today);
  // A day picked before midnight may have left the week by now.
  const day = picked && days.includes(picked) ? picked : today;
  const date = parseDay(day);
  const due = tasksOn(tasks, day);
  const tally = dayTally(tasks, done, day);
  const run = streak(tasks, done, today);
  const dayName = (key: string) => (key === today ? t.today : key === addDays(today, -1) ? t.yesterday : t.weekdays[parseDay(key).getDay()]);

  return (
    <Screen header={<Header title={dayName(day)}><Body bold style={{ color: POSTER.ink }}>{t.dayAndMonth(date.getDate(), t.months[date.getMonth()])}</Body></Header>}>
      <Notices />
      <View style={styles.hero}>
        <Display size={31} style={{ flex: 1 }}>{t.lines[parseDay(today).getDay()]}</Display>
        <Glove size={136} tilt={18} />
      </View>

      <View style={[styles.week, { borderColor: c.line }]}>
        {days.map(key => {
          const p = dayTally(tasks, done, key);
          const on = key === day;
          const full = p.total > 0 && p.done === p.total;
          return (
            <Pressable key={key} onPress={() => setPicked(key === today ? null : key)} accessibilityRole="button" aria-selected={on}
              accessibilityLabel={`${dayName(key)}: ${t.tasksDone(p)}`} style={[styles.day, { borderColor: c.line, backgroundColor: on ? c.ink : 'transparent' }]}>
              <Body maxFontSizeMultiplier={1.1} style={[styles.weekday, { color: on ? c.bg : c.ink }]}>{t.weekdays[parseDay(key).getDay()].slice(0, 3)}</Body>
              <Display size={20} maxFontSizeMultiplier={1.1} style={{ color: on ? c.bg : c.ink }}>{parseDay(key).getDate()}</Display>
              <View style={[styles.dot, { backgroundColor: full ? c.red : 'transparent', borderColor: p.total ? c.red : 'transparent' }]} />
            </Pressable>
          );
        })}
      </View>

      <View>
        <View style={styles.titleRow}>
          <Display>{tasks.length ? t.tasksDone(tally) : t.newTask}</Display>
          {run > 0 && <Body bold><Display style={{ color: c.red }}>{run}</Display> {t.streak(run)}</Body>}
        </View>
        {due.length === 0 && <Body style={{ color: c.soft, paddingVertical: 10 }}>{tasks.length ? t.noTasks : t.firstTask}</Body>}
        {due.map(task => {
          const checked = done.has(doneKey(task.id, day));
          return (
            <View key={task.id} style={[styles.row, { borderColor: c.line }]}>
              <Checkbox checked={checked} label={task.title} onPress={() => toggleDone(task.id, day)} />
              <Pressable onPress={() => setSheet({ task })} style={styles.titleArea} accessibilityRole="button" accessibilityLabel={`${t.editTask}: ${task.title}`}>
                <Body style={[{ flex: 1, fontSize: 19 }, checked && { color: c.soft, textDecorationLine: 'line-through' }]}>{task.title}</Body>
                {task.time && <Body bold>{clock(task.time)}</Body>}
                <Icon name="right" color={c.soft} size={14} />
              </Pressable>
            </View>
          );
        })}
      </View>
      <BigButton label={t.addTask} plus onPress={() => setSheet({ task: null })} />
      {sheet && <TaskSheet task={sheet.task} day={day} onClose={() => setSheet(null)} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 136, marginRight: -8 },
  week: { flexDirection: 'row', borderTopWidth: 2, borderBottomWidth: 2, borderLeftWidth: 2 },
  day: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRightWidth: 2 },
  weekday: { fontSize: 14, lineHeight: 18 },
  dot: { width: 12, height: 12, borderWidth: 2, marginTop: 2 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 12 },
  row: { flexDirection: 'row', borderBottomWidth: 2 },
  titleArea: { flex: 1, minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
});
