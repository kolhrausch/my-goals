import { StatusBar } from 'expo-status-bar';
import { Tabs } from '../components/tabs';
import { StoreProvider } from '../store.tsx';

export default function Layout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Tabs />
    </StoreProvider>
  );
}
