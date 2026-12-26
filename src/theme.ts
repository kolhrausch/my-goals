import { useColorScheme } from 'react-native';

/** The header keeps the same sea colours in light and dark mode. */
export const SEA = { deep: '#06475a', water: '#0a687c', coral: '#ff8066', onCoral: '#2a0d06', track: '#ffffff38' };

const light = {
  bg: '#ffffff', field: '#eef6f7', ink: '#0c2a33', soft: '#4a656d', line: '#d5e3e6',
  done: '#0b7a8f', pending: '#c3dfe4', onDone: '#ffffff', danger: '#b3261e',
};
const dark: typeof light = {
  bg: '#081c22', field: '#122f38', ink: '#e9f5f6', soft: '#a3bfc5', line: '#21414a',
  done: '#3bb3c6', pending: '#24505b', onDone: '#06222a', danger: '#ff9d94',
};

export const useColors = () => (useColorScheme() === 'dark' ? dark : light);
