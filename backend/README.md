# Chat App Backend

Backend API for the mobile chat application with OpenAI integration.

## Prerequisites

- Node.js 18.x or 20.x
- MongoDB (local or Atlas)
- OpenAI API key

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and set:
   - `MONGODB_URI`: Your MongoDB connection string
   - `JWT_SECRET`: A random secret key (at least 32 characters)
   - `OPENAI_API_KEY`: Your OpenAI API key
   - `PORT`: Server port (default: 3000)

3. **Start MongoDB:**
   
   If using local MongoDB:
   ```bash
   mongod
   ```

   Or use MongoDB Atlas cloud service.

## Running

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

## API Endpoints

### Health
- `GET /health` - Health check

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user (requires auth)

### Conversations
- `GET /conversations` - List user's conversations (requires auth)
- `POST /conversations` - Create new conversation (requires auth)
- `GET /conversations/:id/messages` - Get messages (requires auth)
- `POST /conversations/:id/messages` - Send message (requires auth)

## WebSocket Events

Connect to Socket.IO with JWT token:
```javascript
const socket = io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});
```

### Events
- `message:new` - New message created

## Testing

Test the health endpoint:
```bash
curl http://localhost:3000/health
```

Register a user:
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

## Security Features

- Password hashing with bcrypt
- JWT authentication
- Rate limiting
- Input validation with Zod
- CORS configuration
- Error handling

## Tech Stack

- TypeScript
- Express.js
- MongoDB + Mongoose
- Socket.IO
- OpenAI API
- JWT + bcrypt
