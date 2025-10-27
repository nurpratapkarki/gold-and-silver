// Brand theme inspired by the provided logo (Orange + Teal)
const tintColorLight = '#F39200'; // Primary Orange
const tintColorDark = '#F39200';

const palette = {
  primary: '#F39200', // Laxmi orange
  primaryDark: '#D97706',
  teal: '#11B7E1', // Accent teal/cyan
  tealDark: '#0EA5C6',
  background: '#FFFFFF',
  text: '#2C2C2C',
  silver: '#D9D9D9',
  silverDark: '#BFBFBF',
  success: '#22C55E',
  roseGold: '#E8B4B8',
};

export default {
  light: {
    text: palette.text,
    background: palette.background,
    tint: tintColorLight,
    tabIconDefault: '#B0B0B0',
    tabIconSelected: tintColorLight,
    // Keep existing keys to avoid refactors elsewhere
    primaryGold: palette.primary,
    primaryGoldDark: palette.primaryDark,
    silver: palette.silver,
    silverDark: palette.silverDark,
    accentNavy: palette.teal,
    success: palette.success,
    roseGold: palette.roseGold,
  },
  dark: {
    text: '#FFFFFF',
    background: '#0B0B0B',
    tint: tintColorDark,
    tabIconDefault: '#666',
    tabIconSelected: tintColorDark,
    primaryGold: palette.primary,
    primaryGoldDark: palette.primaryDark,
    silver: '#9EA4A8',
    silverDark: '#7A7F83',
    accentNavy: palette.teal,
    success: palette.success,
    roseGold: palette.roseGold,
  },
} as const;
