# Chat App Mobile

React Native mobile app for the AI chat application.

## Prerequisites

- Node.js 18.x or 20.x
- Expo CLI
- iOS Simulator (Mac) or Android Emulator
- Physical device with Expo Go app (optional)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API URL:**
   
   Edit `src/constants/config.ts` and update the `API_URL`:
   
   - For iOS Simulator: `http://localhost:3000`
   - For Android Emulator: `http://10.0.2.2:3000`
   - For physical device: `http://YOUR_LOCAL_IP:3000` (e.g., `http://192.168.1.100:3000`)

   To find your local IP:
   - Mac/Linux: `ifconfig | grep "inet "`
   - Windows: `ipconfig`

## Running

**Start the development server:**
```bash
npm start
```

This will open Expo DevTools in your browser.

**Run on iOS Simulator (Mac only):**
```bash
npm run ios
```

**Run on Android Emulator:**
```bash
npm run android
```

**Run on physical device:**
1. Install Expo Go app from App Store or Google Play
2. Scan the QR code shown in the terminal or Expo DevTools

## Features

### Authentication
- Register with email and password
- Login with existing credentials
- Secure token storage with SecureStore
- Auto-login on app restart

### Conversations
- View list of conversations
- Create new conversation
- Pull-to-refresh to update list
- Offline caching with AsyncStorage

### Chat
- Send messages to AI assistant
- Receive real-time responses
- Message history with pagination
- Real-time updates via Socket.IO
- Optimistic UI updates
- Loading indicators

### Settings
- View account information
- Logout
- Delete account (placeholder)

## Project Structure

```
mobile/
├── src/
│   ├── components/       # Reusable UI components
│   ├── context/          # React context (Auth)
│   ├── navigation/       # Navigation setup
│   ├── screens/          # Screen components
│   ├── services/         # API, Socket, Storage
│   ├── types/            # TypeScript types
│   └── constants/        # Configuration
├── App.tsx               # Root component
└── package.json
```

## Tech Stack

- React Native (Expo)
- TypeScript
- React Navigation
- Axios (HTTP client)
- Socket.IO Client (real-time)
- Expo SecureStore (token storage)
- AsyncStorage (caching)

## Troubleshooting

**Cannot connect to backend:**
- Ensure backend is running on the correct port
- Check API_URL in `src/constants/config.ts`
- For physical devices, ensure phone and computer are on same WiFi network

**Socket.IO not connecting:**
- Check that JWT token is valid
- Verify backend Socket.IO server is running
- Check network connectivity

**Build errors:**
- Clear cache: `expo start -c`
- Reinstall dependencies: `rm -rf node_modules && npm install`
