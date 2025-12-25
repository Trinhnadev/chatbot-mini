# Mobile Chat App with AI Assistant

A production-ready mobile chat application with AI-powered responses. Built with React Native (Expo) for mobile and Node.js/Express for backend, featuring real-time messaging via Socket.IO and OpenAI integration.

## 🚀 Features

### Mobile App
- **Authentication**: Email/password registration and login with JWT
- **Conversations**: Create and manage multiple chat conversations
- **Real-time Chat**: Instant message delivery via Socket.IO
- **AI Assistant**: Powered by OpenAI GPT-3.5-turbo
- **Offline Support**: Message and conversation caching
- **Secure**: Token storage with SecureStore, password hashing with bcrypt

### Backend API
- **RESTful API**: Express.js with TypeScript
- **Real-time**: Socket.IO server with JWT authentication
- **Database**: MongoDB with Mongoose ODM
- **Security**: Rate limiting, input validation, CORS, error handling
- **OpenAI Integration**: Contextual AI responses with conversation history

## 📋 Prerequisites

- **Node.js**: 18.x or 20.x
- **MongoDB**: Local installation or MongoDB Atlas account
- **OpenAI API Key**: Get one from [OpenAI Platform](https://platform.openai.com/)
- **Expo CLI**: For mobile development
- **iOS Simulator** (Mac) or **Android Emulator** for testing

## 🛠️ Quick Start

### 1. Clone and Setup

```bash
# Navigate to the project directory
cd d:/Money

# The project structure is already created with:
# - backend/  (Node.js API)
# - mobile/   (React Native app)
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env and set:
# - MONGODB_URI (your MongoDB connection string)
# - JWT_SECRET (random 32+ character string)
# - OPENAI_API_KEY (your OpenAI API key)

# Start MongoDB (if using local)
# mongod

# Run backend in development mode
npm run dev
```

Backend will start on `http://localhost:3000`

### 3. Mobile Setup

```bash
cd ../mobile

# Install dependencies
npm install

# Update API URL in src/constants/config.ts
# - For iOS Simulator: http://localhost:3000
# - For Android Emulator: http://10.0.2.2:3000
# - For physical device: http://YOUR_LOCAL_IP:3000

# Start Expo development server
npm start

# Then:
# - Press 'i' for iOS Simulator
# - Press 'a' for Android Emulator
# - Scan QR code with Expo Go app on physical device
```

## 📱 Usage Flow

1. **Register**: Create an account with email and password
2. **Login**: Sign in with your credentials
3. **Create Conversation**: Tap the + button to start a new chat
4. **Send Message**: Type and send a message to the AI assistant
5. **Receive Response**: Get instant AI-powered responses
6. **View History**: All messages are saved and synced across devices

## 🏗️ Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/          # Database, environment config
│   ├── models/          # MongoDB schemas (User, Conversation, Message)
│   ├── controllers/     # Request handlers
│   ├── services/        # OpenAI, Socket.IO services
│   ├── middleware/      # Auth, validation, rate limiting, errors
│   ├── routes/          # API endpoints
│   ├── types/           # TypeScript types
│   ├── utils/           # Logger utility
│   └── server.ts        # Entry point
└── package.json
```

### Mobile Structure
```
mobile/
├── src/
│   ├── components/      # Reusable UI components
│   ├── context/         # Auth context
│   ├── navigation/      # React Navigation setup
│   ├── screens/         # Screen components
│   ├── services/        # API, Socket.IO, Storage
│   ├── types/           # TypeScript interfaces
│   └── constants/       # Configuration
├── App.tsx
└── package.json
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user

### Conversations
- `GET /conversations` - List user's conversations
- `POST /conversations` - Create new conversation
- `GET /conversations/:id/messages` - Get messages (paginated)
- `POST /conversations/:id/messages` - Send message (triggers AI response)

### Health
- `GET /health` - Health check

## 🔐 Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **JWT Authentication**: 7-day token expiration
- **Rate Limiting**: 
  - Auth endpoints: 5 requests / 15 minutes
  - Message endpoints: 20 requests / minute
  - General API: 100 requests / minute
- **Input Validation**: Zod schemas for all inputs
- **CORS**: Configured for mobile app
- **Error Handling**: Centralized error middleware
- **API Key Protection**: OpenAI key never exposed to client

## 🧪 Testing

### Backend Testing

```bash
cd backend

# Health check
curl http://localhost:3000/health

# Register user
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'

# Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

### Mobile Testing

1. Run on iOS Simulator or Android Emulator
2. Register a new account
3. Create a conversation
4. Send messages and verify AI responses
5. Test real-time updates by sending messages
6. Close and reopen app to verify persistence

## 📊 Database Schema

### User
- email (unique, indexed)
- passwordHash
- createdAt

### Conversation
- userId (reference to User)
- title (auto-generated from first message)
- createdAt, updatedAt

### Message
- conversationId (reference to Conversation)
- userId (reference to User)
- role (user | assistant | system)
- content
- createdAt
- Indexes: conversationId + createdAt

## 🔄 Real-time Flow

1. User sends message via mobile app
2. POST request to `/conversations/:id/messages`
3. Backend saves user message to database
4. Backend emits `message:new` event via Socket.IO
5. Backend calls OpenAI API with conversation history
6. Backend saves assistant response to database
7. Backend emits `message:new` event for assistant message
8. Mobile app receives events and updates UI instantly

## 🚨 Troubleshooting

### Backend Issues

**MongoDB connection failed:**
- Verify MongoDB is running
- Check MONGODB_URI in .env
- Ensure network connectivity to MongoDB Atlas

**OpenAI API errors:**
- Verify OPENAI_API_KEY is valid
- Check API quota and billing
- Review error logs for details

### Mobile Issues

**Cannot connect to backend:**
- Ensure backend is running
- Check API_URL in config.ts
- For physical devices, use local IP address
- Ensure phone and computer on same WiFi

**Socket.IO not connecting:**
- Verify JWT token is valid
- Check backend Socket.IO server is running
- Review network connectivity

## 📦 Tech Stack

### Backend
- Node.js + TypeScript
- Express.js
- MongoDB + Mongoose
- Socket.IO
- OpenAI API
- bcrypt + jsonwebtoken
- Zod (validation)
- express-rate-limit

### Mobile
- React Native (Expo)
- TypeScript
- React Navigation
- Axios
- Socket.IO Client
- Expo SecureStore
- AsyncStorage

## 📄 License

MIT

## 👥 Support

For issues or questions:
1. Check the troubleshooting section
2. Review backend and mobile README files
3. Check API examples in API_EXAMPLES.md
