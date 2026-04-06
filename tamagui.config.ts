import { config } from '@tamagui/config/v3';
import { createTamagui } from 'tamagui';

export const tamaguiConfig = createTamagui({
  ...config,

  themes: {
    ...config.themes,
    dark: {
      ...config.themes.dark,
      background: '#0E1522', // Main background (Dark Navy)
      backgroundHover: '#1A2436',
      backgroundPress: '#232D42',
      backgroundFocus: '#232D42',
      color: '#FFFFFF', // Primary Text
      colorHover: '#E2E8F0',
      colorPress: '#CBD5E1',
      colorFocus: '#A9B2C3', // Secondary Text
      borderColor: 'rgba(255,255,255,0.06)', // Subtle border
      borderColorHover: 'rgba(255,255,255,0.1)',
      accent: '#F97316', // Orange Accent (matching logo)
      accentColor: '#0E1522', // Text on accent
      surface: '#1A2436', // Card background

      // Status colors
      success: '#4ADE80',
      warning: '#FACC15',
      error: '#EF4444',
      info: '#3B82F6',
    },
    light: {
      ...config.themes.light,
      background: '#FFFFFF',
      backgroundHover: '#F4F4F5',
      backgroundPress: '#E4E4E7',
      backgroundFocus: '#E4E4E7',
      color: '#09090B',
      colorHover: '#18181B',
      colorPress: '#27272A',
      colorFocus: '#27272A',
      borderColor: '#E4E4E7',
      borderColorHover: '#D4D4D8',
      accent: '#65A30D', // Lime-600 (Darker green for light mode contrast)
      accentColor: '#FFFFFF',
      surface: '#F4F4F5', // Zinc-100

      // Status colors
      success: '#22C55E',
      warning: '#EAB308',
      error: '#EF4444',
      info: '#3B82F6',
    },
  },
});

export type AppTamaguiConfig = typeof tamaguiConfig;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppTamaguiConfig { }
}
