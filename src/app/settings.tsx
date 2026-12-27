import { Notices } from '../components/notices.tsx';
import { Body, Choices, Header, Labelled, Screen } from '../components/ui.tsx';
import { useStore } from '../store.tsx';

export default function SettingsScreen() {
  const { language, setLanguage, t } = useStore();
  return (
    <Screen header={<Header title={t.settings} />}>
      <Notices />
      <Labelled label={t.language}>
        <Choices value={language} onChange={setLanguage} options={[{ value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }]} />
      </Labelled>
      <Body>{t.storageNote}</Body>
    </Screen>
  );
}
