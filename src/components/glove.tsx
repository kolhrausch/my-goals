import Svg, { G, Path, Rect } from 'react-native-svg';
import { POSTER } from '../theme.ts';

/** A boxing glove in flat poster inks: red, black and white. */
export function Glove({ size, tilt = 0 }: { size: number; tilt?: number }) {
  const ink = { stroke: POSTER.ink, strokeWidth: 7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="-10 -4 240 240" aria-hidden>
      <G transform={`rotate(${tilt} 110 110)`}>
        <Path d="M70 150C62 128 54 112 54 84C54 42 84 16 126 16C170 16 196 46 194 88C193 116 178 132 170 150Z" fill={POSTER.red} {...ink} />
        <Path d="M150 27C176 38 186 62 182 88C180 108 170 122 163 134C168 100 172 60 150 27Z" fill={POSTER.ink} opacity={0.28} />
        <Path d="M76 66C80 46 96 34 116 32" fill="none" stroke={POSTER.white} strokeWidth={8} strokeLinecap="round" />
        <Path d="M66 128C40 124 22 104 24 80C26 60 48 54 60 70C70 84 74 94 92 100C104 104 106 118 96 124C88 129 78 130 66 128Z" fill={POSTER.red} {...ink} />
        <Path d="M36 82C36 74 42 70 48 74" fill="none" stroke={POSTER.white} strokeWidth={6} strokeLinecap="round" />
        <Path d="M112 84C130 92 150 92 168 82" fill="none" {...ink} strokeWidth={5} />
        <Path d="M68 150H172L178 204H62Z" fill={POSTER.white} {...ink} />
        <Rect x={64} y={168} width={112} height={17} fill={POSTER.ink} />
      </G>
    </Svg>
  );
}
