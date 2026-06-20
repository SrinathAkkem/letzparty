/**
 * Design tokens extracted from Figma
 * Auto-generated theme configuration for LetzParty
 */

// Color Palette
export const Colors = {
  // Primary Colors
  primary: '#FF5C00', // Blaze Orange
  secondary: '#208AEF', // Blue
  accent: '#7B2FBE', // Purple

  // Orange Palette
  blazeOrange: '#FF5C00',
  burningOrange: '#EF5350',
  coral: '#FF8C42',
  salmon: '#FF8A65',
  orange: '#FF6020',
  neonCarrot: '#FF6B35',

  // Warm Peachy Palette
  seashellPeach: '#F8F6F2',
  springWood: '#FFF0E8',
  pampas: '#FFE8D0',
  romantic: '#FFD4B8',
  seashellPeach2: '#F8F6F2',

  // Red/Pink Palette
  cerise: '#DB2777',
  grenadier: '#C43D00',
  systemRed: '#FF3B30',
  pink: '#FF2D6B',

  // Purple/Violet
  electricViolet: '#7C3AED',
  seance: '#7B1FA2',
  violet: '#K6ZKDS',

  // Blue Palette
  persianBlue: '#1D4ED8',
  denim: '#1565C0',

  // Green Palette
  seaGreen: '#2E7D32',
  emerald: '#059669',
  lightGreen: '#E5F1E0',

  // Social Platform Colors
  facebook: '#1877F2',
  whatsapp: '#25D366',
  instagram: '#E1306C',
  google: '#4285F4',
  youtube: '#FF0000',
  twitter: '#1DA1F2',
  telegram: '#0088cc',

  // Neutral Palette
  white: '#FFFFFF',
  black: '#000000',
  codGray: '#111111',
  mineshaft: '#3D3D3D',
  tundora: '#444444',
  boulder: '#777777',
  silver: '#BBBBBB',
  satinLinen: '#E5E0D8',

  // Text Colors
  textPrimary: '#000000',
  textSecondary: '#777777',
  textTertiary: '#BBBBBB',
  textInverse: '#FFFFFF',
  
  // Alias for compatibility
  dark: '#1A1A1A',

  // Background Colors
  backgroundPrimary: '#FFFFFF',
  backgroundSecondary: '#F8F6F2',
  backgroundTertiary: '#FFF0E8',
  backgroundDark: '#111111',

  // Border Colors
  borderLight: '#E5E0D8',
  borderDefault: '#CCC7C7',
  borderDark: '#777777',
};

// Typography
export const Typography = {
  // Font Families
  fontFamilies: {
    primary: 'Poppins', // Default font
    secondary: 'Sora', // Headings
    accent: 'Caveat', // Special text
    mono: 'Inter',
    serif: 'Averia Serif Libre',
  },

  // Font Sizes (in pixels)
  sizes: {
    xs: 8,
    sm: 10,
    md: 12,
    base: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 22,
    '4xl': 24,
    '5xl': 28,
    '6xl': 32,
    '7xl': 36,
    '8xl': 40,
    '9xl': 48,
  },

  // Font Weights
  weights: {
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },

  // Line Heights
  lineHeights: {
    tight: 1,
    snug: 1.2,
    normal: 1.26,
    relaxed: 1.5,
    loose: 1.6,
    double: 2,
  },

  // Letter Spacing
  letterSpacing: {
    tighter: -0.05,
    tight: -0.025,
    normal: 0,
    wide: 0.025,
    wider: 0.05,
    widest: 0.1,
  },

  // Predefined Styles
  styles: {
    // Headings
    h1: {
      fontFamily: 'Sora',
      fontSize: 36,
      fontWeight: 800,
      lineHeight: 1.11,
    },
    h2: {
      fontFamily: 'Sora',
      fontSize: 28,
      fontWeight: 800,
      lineHeight: 1.2,
    },
    h3: {
      fontFamily: 'Sora',
      fontSize: 24,
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h4: {
      fontFamily: 'Sora',
      fontSize: 20,
      fontWeight: 700,
      lineHeight: 1.2,
    },
    h5: {
      fontFamily: 'Poppins',
      fontSize: 18,
      fontWeight: 600,
      lineHeight: 1.5,
    },
    h6: {
      fontFamily: 'Poppins',
      fontSize: 16,
      fontWeight: 600,
      lineHeight: 1.5,
    },

    // Body Text
    body: {
      fontFamily: 'Poppins',
      fontSize: 14,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    bodySmall: {
      fontFamily: 'Poppins',
      fontSize: 12,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    bodyMedium: {
      fontFamily: 'Poppins',
      fontSize: 16,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    // Buttons
    button: {
      fontFamily: 'Sora',
      fontSize: 14,
      fontWeight: 800,
      lineHeight: 1.26,
    },
    buttonSmall: {
      fontFamily: 'Sora',
      fontSize: 11,
      fontWeight: 800,
      lineHeight: 1.26,
    },
    buttonLarge: {
      fontFamily: 'Sora',
      fontSize: 16,
      fontWeight: 800,
      lineHeight: 1.26,
    },

    // Labels
    label: {
      fontFamily: 'Poppins',
      fontSize: 11,
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: 0.05,
    },
    labelSmall: {
      fontFamily: 'Poppins',
      fontSize: 10,
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: 0.05,
    },

    // Captions
    caption: {
      fontFamily: 'Poppins',
      fontSize: 10,
      fontWeight: 400,
      lineHeight: 1.5,
    },

    // Special
    special: {
      fontFamily: 'Caveat',
      fontSize: 24,
      fontWeight: 700,
      lineHeight: 1.2,
    },
  },
};

// Spacing
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 56,
  '7xl': 64,
};

// Border Radius
export const BorderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 24,
  '4xl': 32,
  full: 9999,
};

// Shadows
export const Shadows = {
  none: 'none',
  xs: '0px 1px 2px 0px rgba(0, 0, 0, 0.05)',
  sm: '0px 1px 4px 0px rgba(0, 0, 0, 0.04)',
  md: '0px 4px 6px 0px rgba(0, 0, 0, 0.07)',
  lg: '0px 4px 16px 0px rgba(255, 92, 0, 0.35)',
  xl: '0px 8px 24px 0px rgba(0, 0, 0, 0.12)',
  '2xl': '0px 16px 32px 0px rgba(0, 0, 0, 0.1)',
  inner: 'inset 0px 2px 4px 0px rgba(0, 0, 0, 0.05)',
  focus: '0px 0px 0px 3px rgba(255, 92, 0, 0.1)',
};

// Gradients
export const Gradients = {
  orangeGradient:
    'linear-gradient(145deg, rgba(255, 122, 47, 1) 0%, rgba(255, 92, 0, 1) 100%)',
  warmGradient:
    'linear-gradient(145deg, rgba(255, 240, 232, 1) 0%, rgba(255, 212, 184, 1) 100%)',
  peachGradient:
    'linear-gradient(162deg, rgba(255, 245, 238, 1) 0%, rgba(255, 240, 232, 1) 100%)',
  coolGradient:
    'linear-gradient(145deg, rgba(248, 245, 255, 1) 0%, rgba(237, 224, 255, 1) 100%)',
  darkGradient:
    'linear-gradient(145deg, rgba(28, 18, 8, 1) 0%, rgba(13, 10, 4, 1) 100%)',
  darkerGradient:
    'linear-gradient(145deg, rgba(13, 13, 26, 1) 0%, rgba(8, 8, 20, 1) 100%)',
  nightGradient:
    'linear-gradient(145deg, rgba(13, 13, 32, 1) 0%, rgba(8, 8, 20, 1) 100%)',
  blueGradient:
    'linear-gradient(180deg, rgba(255, 217, 195, 1) 0%, rgba(255, 234, 222, 1) 100%)',
  overlayGradient:
    'linear-gradient(0deg, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.2) 45%, rgba(0, 0, 0, 0) 70%)',
  vibrantGradient:
    'linear-gradient(135deg, rgba(245, 133, 41, 1) 100%, rgba(221, 42, 123, 1) 100%, rgba(81, 91, 212, 1) 100%)',
};

// Opacity
export const Opacity = {
  0: 0,
  5: 0.05,
  10: 0.1,
  20: 0.2,
  25: 0.25,
  30: 0.3,
  40: 0.4,
  50: 0.5,
  60: 0.6,
  70: 0.7,
  75: 0.75,
  80: 0.8,
  85: 0.85,
  90: 0.9,
  95: 0.95,
  100: 1,
};

// Animation/Transition
export const Animations = {
  fast: '150ms ease-in-out',
  base: '200ms ease-in-out',
  slow: '300ms ease-in-out',
  slower: '500ms ease-in-out',
};

// Breakpoints
export const Breakpoints = {
  xs: 320,
  sm: 480,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

// Component Defaults
export const ComponentDefaults = {
  button: {
    padding: '12px 20px',
    borderRadius: BorderRadius.md,
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.bold,
    minHeight: 44, // iOS touch target
  },
  input: {
    padding: '12px 16px',
    borderRadius: BorderRadius.md,
    fontSize: Typography.sizes.base,
    minHeight: 44,
    borderWidth: 1,
  },
  card: {
    padding: '16px',
    borderRadius: BorderRadius.lg,
    boxShadow: Shadows.sm,
  },
  badge: {
    padding: '4px 8px',
    borderRadius: BorderRadius.full,
    fontSize: Typography.sizes.xs,
    fontWeight: Typography.weights.semibold,
  },
};

// Z-Index Scale
export const ZIndex = {
  hide: -1,
  base: 0,
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  backdrop: 1040,
  offcanvas: 1050,
  modal: 1060,
  popover: 1070,
  tooltip: 1080,
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
  Gradients,
  Opacity,
  Animations,
  Breakpoints,
  ComponentDefaults,
  ZIndex,
};
