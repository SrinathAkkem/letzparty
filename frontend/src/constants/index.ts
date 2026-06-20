/**
 * Central export file for all design system tokens and components
 * Import from this file to access the complete design system
 */

import { Colors, Typography, Spacing, BorderRadius, Shadows, Gradients, Opacity, Animations, Breakpoints, ComponentDefaults, ZIndex } from './theme';
import { Assets } from './assets';

export { Colors, Typography, Spacing, BorderRadius, Shadows, Gradients, Opacity, Animations, Breakpoints, ComponentDefaults, ZIndex };
export { Assets };
export type { default } from './theme';

// Design System Export
export const DesignSystem = {
  // Theme
  theme: {
    import: "import { Colors, Typography, Spacing, BorderRadius, Shadows, Gradients, Opacity, Animations, Breakpoints, ComponentDefaults, ZIndex } from '@/constants'",
    usage: "Use Colors.primary, Typography.sizes.lg, Spacing.md, etc.",
  },

  // Assets
  assets: {
    import: "import { Assets } from '@/constants'",
    usage: "Use Assets.images.partyBackground1, Assets.icons.camera, etc.",
  },

  // Components using theme
  components: {
    Button: {
      import: "import { Button } from '@/components/Button'",
      variants: ['primary', 'secondary', 'outlined', 'danger', 'success'],
      sizes: ['small', 'medium', 'large'],
      example: '<Button label="Click Me" onPress={() => {}} variant="primary" size="large" />',
    },
    Card: {
      import: "import { Card } from '@/components/Card'",
      variants: ['default', 'notification', 'user', 'call', 'featured'],
      example: '<Card variant="featured" title="Hello" subtitle="World" />',
    },
    Input: {
      import: "import { Input } from '@/components/Input'",
      types: ['text', 'email', 'phone', 'password'],
      example: '<Input label="Email" type="email" value={email} onChangeText={setEmail} />',
    },
    Icon: {
      import: "import { Icon, IconButton } from '@/components/Icon'",
      libraries: ['material', 'feather', 'fontawesome', 'ionicons'],
      sizes: ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'],
      example: '<Icon name="heart" library="material" size="lg" color={Colors.primary} />',
    },
  },

  // Color Palette
  colors: {
    primary: Colors.primary,
    secondary: Colors.secondary,
    accent: Colors.accent,
    description: 'Use from Colors object: Colors.blazeOrange, Colors.white, Colors.textPrimary, etc.',
  },

  // Typography
  typography: {
    families: {
      primary: 'Poppins',
      secondary: 'Sora',
      accent: 'Caveat',
    },
    description: 'Use from Typography.styles: Typography.styles.h1, Typography.styles.body, etc.',
  },

  // Get Started
  quickStart: `
    1. Import theme: import { Colors, Typography } from '@/constants'
    2. Import components: import { Button, Card, Input } from '@/components'
    3. Use in JSX: <Button label="Click" onPress={() => {}} variant="primary" />
    4. Apply colors: style={{ color: Colors.primary, backgroundColor: Colors.backgroundSecondary }}
    5. Apply typography: style={{ fontFamily: Typography.fontFamilies.primary, fontSize: Typography.sizes.lg }}
  `,
};
