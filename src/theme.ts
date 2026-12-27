import { useColorScheme, type DimensionValue } from 'react-native';

export const FONT = { display: 'Anton_400Regular', text: 'BarlowSemiCondensed_500Medium', bold: 'BarlowSemiCondensed_700Bold' };

/** A printed fight poster: yellow card, black ink, one red. The header is the same in both modes. */
export const POSTER = { card: '#ffc629', ink: '#16120b', red: '#c4122f', blue: '#1d4e9e', white: '#ffffff' };

const light = {
  bg: POSTER.card, ink: POSTER.ink, soft: '#4d3d10', line: POSTER.ink, field: '#ffe08a',
  red: POSTER.red, pending: '#d79f0f', danger: '#9c0d24',
};
const dark: typeof light = {
  bg: '#16120b', ink: '#fbf1d6', soft: '#c9bb95', line: '#54482f', field: '#2c2517',
  red: '#dc2c40', pending: '#54482f', danger: '#ff8b93',
};

export const useColors = () => (useColorScheme() === 'dark' ? dark : light);

// The safe areas come straight from CSS: Expo Router's provider always reports 0 on the web,
// which put the header under the iPhone status bar.
export const SAFE_TOP = 'env(safe-area-inset-top, 0px)' as DimensionValue;
export const SAFE_BOTTOM = 'env(safe-area-inset-bottom, 0px)' as DimensionValue;
