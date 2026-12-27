import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { BarlowSemiCondensed_500Medium } from '@expo-google-fonts/barlow-semi-condensed/500Medium';
import { BarlowSemiCondensed_700Bold } from '@expo-google-fonts/barlow-semi-condensed/700Bold';
import { useFonts } from 'expo-font';
import { Tabs } from '../components/tabs.tsx';
import { StoreProvider } from '../store.tsx';

export default function Layout() {
  const [loaded, error] = useFonts({ Anton_400Regular, BarlowSemiCondensed_500Medium, BarlowSemiCondensed_700Bold });
  if (!loaded && !error) return null;
  return <StoreProvider><Tabs /></StoreProvider>;
}
