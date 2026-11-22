import { useColorScheme } from 'react-native';

/** Same palette as the website (tailwind.config.ts + globals.css). */
const light = {
  bg: '#FFF8EF',
  surface: '#FFFFFF',
  surfaceAlt: '#FFF1E0',
  border: '#F0E2D0',
  text: '#24140A',
  textSoft: '#6B5444',
  textFaint: '#A08A78',
  red: '#E3262F',
  orange: '#FF7A1A',
  amber: '#FFB21A',
  giraffe: '#F5A623',
  green: '#0F9D58',
  night: '#24140A',
  chip: '#FFFFFF',
  chipOn: '#24140A',
  chipOnText: '#FFFFFF',
  overlay: 'rgba(36,20,10,0.45)',
};

const dark: typeof light = {
  bg: '#140B05',
  surface: '#21150D',
  surfaceAlt: '#2B1C12',
  border: '#3A2819',
  text: '#FFF4E6',
  textSoft: '#D9C3AE',
  textFaint: '#9C8571',
  red: '#FF4A52',
  orange: '#FF8A33',
  amber: '#FFC044',
  giraffe: '#F5A623',
  green: '#34C27A',
  night: '#0B0603',
  chip: '#21150D',
  chipOn: '#FFF4E6',
  chipOnText: '#24140A',
  overlay: 'rgba(0,0,0,0.6)',
};

export type Palette = typeof light;

export function useColors(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
