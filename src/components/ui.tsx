import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type TextProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useStore } from '../store.tsx';
import { FONT, POSTER, SAFE_BOTTOM, SAFE_TOP, useColors } from '../theme.ts';

/** Poster lettering: tall, heavy capitals. */
export function Display({ size = 26, style, ...props }: TextProps & { size?: number }) {
  const c = useColors();
  return <Text {...props} style={[{ fontFamily: FONT.display, fontSize: size, lineHeight: size * 1.28, color: c.ink, textTransform: 'uppercase' }, style]} />;
}

export function Body({ bold = false, style, ...props }: TextProps & { bold?: boolean }) {
  const c = useColors();
  return <Text {...props} style={[{ fontFamily: bold ? FONT.bold : FONT.text, fontSize: 18, lineHeight: 24, color: c.ink }, style]} />;
}

const ICONS = { check: 'M4 12.5l5.5 5.5L20 6.5', plus: 'M12 4v16M4 12h16', minus: 'M4 12h16', left: 'M15 4l-8 8 8 8', right: 'M9 4l8 8-8 8' };

export function Icon({ name, color, size = 22 }: { name: keyof typeof ICONS; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={ICONS[name]} stroke={color} strokeWidth={3.6} />
    </Svg>
  );
}

/** The three ropes of a boxing ring. */
export function Ropes() {
  return (
    <View aria-hidden>
      {[POSTER.red, POSTER.white, POSTER.blue].map(color => (
        <View key={color} style={{ height: 6, backgroundColor: color, borderTopWidth: 2, borderColor: POSTER.ink, boxSizing: 'content-box' }} />
      ))}
      <View style={{ height: 2, backgroundColor: POSTER.ink }} />
    </View>
  );
}

/** Black strip behind the iPhone status bar, then the poster title. */
export function Header({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View>
      <View style={{ height: SAFE_TOP, backgroundColor: POSTER.ink }} />
      <View style={styles.header}>
        <Display size={40} numberOfLines={1} maxFontSizeMultiplier={1.05} style={styles.title} accessibilityRole="header">{title}</Display>
        {children}
      </View>
      <Ropes />
    </View>
  );
}

export function YearSwitch() {
  const { year, setYear, t } = useStore();
  const step = (by: number, icon: 'left' | 'right', label: string) => (
    <Pressable onPress={() => setYear(year + by)} style={styles.yearStep} accessibilityRole="button" accessibilityLabel={label}>
      <Icon name={icon} color={POSTER.card} />
    </Pressable>
  );
  return (
    <View style={styles.years}>
      {step(-1, 'left', t.previousYear)}
      <Display size={24} style={styles.year}>{year}</Display>
      {step(1, 'right', t.nextYear)}
    </View>
  );
}

export function Screen({ header, children }: { header: ReactNode; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {header}
      <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
    </View>
  );
}

type Option<T> = { value: T; label: string; name?: string };

/** Choices side by side, or in rows of `columns`. */
export function Choices<T extends string | number>({ options, value, onChange, columns }: {
  options: Option<T>[]; value: T | T[]; onChange: (value: T) => void; columns?: number;
}) {
  const c = useColors();
  const perRow = columns ?? options.length;
  return (
    <View style={[styles.choices, { borderColor: c.line }]}>
      {options.map(o => {
        const on = Array.isArray(value) ? value.includes(o.value) : o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="button" accessibilityLabel={o.name}
            aria-selected={on}
            style={[styles.choice, { width: `${100 / perRow}%`, borderColor: c.line, backgroundColor: on ? c.red : 'transparent' }]}>
            <Display size={17} numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ color: on ? '#fff' : c.ink }}>{o.label}</Display>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Checkbox({ checked, label, onPress }: { checked: boolean; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} style={styles.checkArea} accessibilityRole="checkbox" accessibilityLabel={label} aria-checked={checked}>
      <View style={[styles.check, { borderColor: checked ? c.red : c.ink, backgroundColor: checked ? c.red : 'transparent' }]}>
        {checked && <Icon name="check" color="#fff" />}
      </View>
    </Pressable>
  );
}

export function BigButton({ label, plus = false, onPress, disabled = false }: {
  label: string; plus?: boolean; onPress: () => void; disabled?: boolean;
}) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [styles.big, { backgroundColor: c.red, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }]}>
      {plus && <Icon name="plus" color="#fff" size={20} />}
      <Display size={22} style={{ color: '#fff' }}>{label}</Display>
    </Pressable>
  );
}

export function LinkButton({ label, onPress, color }: { label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable onPress={onPress} style={styles.link} accessibilityRole="button">
      <Body bold style={[{ textDecorationLine: 'underline' }, color ? { color } : null]}>{label}</Body>
    </Pressable>
  );
}

export function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return <View style={{ gap: 8 }}><Body bold>{label}</Body>{children}</View>;
}

export function Field(props: TextInputProps) {
  const c = useColors();
  return <TextInput placeholderTextColor={c.soft} {...props} style={[styles.field, { color: c.ink, backgroundColor: c.field, borderColor: c.line }]} />;
}

/** Full-screen form that slides up. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useStore();
  const c = useColors();
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <View style={{ height: SAFE_TOP, backgroundColor: POSTER.ink }} />
        <View style={styles.sheetBar}>
          <Display size={28} numberOfLines={1} maxFontSizeMultiplier={1.05} style={styles.title} accessibilityRole="header">{title}</Display>
          <LinkButton label={t.cancel} onPress={onClose} color={POSTER.ink} />
        </View>
        <Ropes />
        <ScrollView contentContainerStyle={[styles.body, { gap: 26 }]} keyboardShouldPersistTaps="handled">
          {children}
          <View style={{ height: SAFE_BOTTOM }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: POSTER.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, paddingVertical: 8, minHeight: 72 },
  title: { color: POSTER.ink, flexShrink: 1 },
  years: { flexDirection: 'row', alignItems: 'center', backgroundColor: POSTER.ink },
  yearStep: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  year: { color: POSTER.card, minWidth: 52, textAlign: 'center' },
  body: { padding: 18, gap: 22, paddingBottom: 36 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 2, borderLeftWidth: 2 },
  choice: { minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRightWidth: 2, borderBottomWidth: 2, paddingHorizontal: 2 },
  checkArea: { width: 50, minHeight: 52, justifyContent: 'center' },
  check: { width: 34, height: 34, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  big: { minHeight: 58, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  link: { minHeight: 46, justifyContent: 'center' },
  field: { minHeight: 52, borderWidth: 2, paddingHorizontal: 12, fontSize: 18, fontFamily: FONT.text },
  sheetBar: { backgroundColor: POSTER.card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, paddingVertical: 6, minHeight: 60 },
});
