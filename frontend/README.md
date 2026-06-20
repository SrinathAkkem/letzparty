# LetzParty Frontend

React Native mobile application built with Expo for video conferencing and social celebrations.

## Tech Stack

- **Framework**: React Native 0.85.3 with Expo SDK 56
- **Language**: TypeScript 6.0.3
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **Data Fetching**: TanStack React Query
- **Styling**: NativeWind (Tailwind CSS for React Native)
- **UI Components**: Custom design system with Expo UI

## Prerequisites

- Node.js 18+ and npm/yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Studio (for emulators)
- Expo Go app (for physical device testing)

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on web
npm run web
```

## Project Structure

```
src/
├── app/              # Expo Router pages (file-based routing)
│   ├── (tabs)/       # Tab navigation screens
│   ├── auth/         # Authentication flow
│   ├── call/         # Video call screens
│   ├── chat/         # Chat screens
│   └── profile/      # Profile management
├── components/       # Reusable UI components
├── constants/        # Theme, colors, design tokens
├── hooks/            # Custom React hooks
├── services/         # API client and services
├── store/            # Zustand state management
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## Features

- 📱 **Authentication**: Phone-based auth with OTP verification
- 🎥 **Video Calls**: Real-time video conferencing powered by Agora
- 💬 **Chat**: In-call and direct messaging
- 📸 **Memories**: 7-day ephemeral photo/video sharing
- 👥 **Contacts**: Contact management with favorites
- 💳 **Payments**: Stripe integration for premium features
- 🎨 **AI Filters**: Real-time video filters
- 🎵 **Music**: Background music for calls
- 🎁 **Wishes**: Gift and wish board

## Environment Variables

Create a `.env` file in the frontend directory:

```env
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
EXPO_PUBLIC_AGORA_APP_ID=your_agora_app_id
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

## Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android
- `npm run ios` - Run on iOS
- `npm run web` - Run on web
- `npm run lint` - Run ESLint
- `npm test` - Run Jest tests
- `npm run type-check` - Run TypeScript compiler check
- `npm run build:ios` - Build iOS app with EAS
- `npm run build:android` - Build Android app with EAS

## Design System

The app uses a comprehensive design system located in `src/constants/theme.ts`:

- **Colors**: Brand colors (Blaze Orange #FF5C00), neutrals, social platform colors
- **Typography**: Sora (headings), Poppins (body), Caveat (special)
- **Spacing**: 4px base unit, responsive scale
- **Components**: Pre-styled button, input, card, badge components

## Contributing

1. Follow the existing code structure and naming conventions
2. Use TypeScript for all new files
3. Follow the design system for consistent styling
4. Write unit tests for new features
5. Run linter before committing: `npm run lint`

## License

Proprietary - All rights reserved
