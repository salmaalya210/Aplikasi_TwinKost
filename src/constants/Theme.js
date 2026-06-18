// Twin Kost — Design System
// Palette: Deep rose noir meets warm ivory — boutique hotel energy

export const COLORS = {
  // Core brand
  primary:      '#B5184E',   // deep rose — authoritative, warm
  primaryLight: '#D4245E',
  primaryDark:  '#8C0F39',
  
  // Gradient colors (Red-Pink-Purple)
  gradientStart: '#B5184E',  // Red-pink
  gradientMid:   '#E91E63',  // Vibrant Pink
  gradientEnd:   '#673AB7',  // Deep Purple
  
  // Surface layers
  canvas:       '#FBF7F5',   // warm off-white — never flat white
  surface:      '#FFFFFF',
  surfaceAlt:   '#FDF0F4',   // blush tinted card
  
  // Ink
  ink:          '#1A1017',   // near-black with rose undertone
  inkMid:       '#5C4553',   // muted mauve-brown for labels
  inkLight:     '#9B7F8E',   // placeholder, captions
  inkGhost:     '#D4C0CB',   // dividers, disabled
  
  // Semantic
  success:      '#2A8C5F',
  error:        '#C0392B',
  warning:      '#D4850A',
  
  // Accent
  gold:         '#C9973A',   // premium accent for highlights
  blush:        '#F5D0DC',   // soft backgrounds
  
  // Shadows
  shadowColor:  'rgba(181, 24, 78, 0.12)',
  shadowDark:   'rgba(26, 16, 23, 0.08)',
};

export const TYPOGRAPHY = {
  // Display — used for hero numbers, room prices, key moments
  display: {
    fontFamily: 'Georgia',
    letterSpacing: -0.5,
  },
  // Title — section headers, card titles  
  title: {
    fontFamily: 'Georgia',
    letterSpacing: 0,
  },
  // Body — system sans, clean and readable
  body: {
    fontFamily: 'System',
    letterSpacing: 0.1,
  },
  // Label — tight tracking for tags, badges, metadata
  label: {
    fontFamily: 'System',
    letterSpacing: 0.8,
  },
};

export const RADIUS = {
  xs:   6,
  sm:   10,
  md:   16,
  lg:   22,
  xl:   28,
  pill: 999,
};

export const SHADOW = {
  sm: {
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  md: {
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 6,
  },
  lg: {
    shadowColor: COLORS.shadowDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 10,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};