import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header, Segments } from '../components/controls.tsx';
import { useStore } from '../store.tsx';
import { useColors } from '../theme.ts';

export default function SettingsScreen() {
  const { language, setLanguage, t } = useStore();
  const c = useColors();
  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Header title={t.settings} />
      <ScrollView contentInsetAdjustmentBehavior="never" contentContainerStyle={styles.body}>
        <View>
          <Text style={[styles.heading, { color: c.ink }]} accessibilityRole="header">{t.language}</Text>
          <Segments value={language} onChange={setLanguage}
            options={[{ value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }]} />
        </View>
        <Text style={{ color: c.soft, fontSize: 16, lineHeight: 22 }}>{t.storageNote}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, gap: 28, paddingBottom: 140 },
  heading: { fontSize: 20, fontWeight: '700', marginBottom: 10 },
});
