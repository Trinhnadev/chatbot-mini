# API Examples

Example requests and responses for all API endpoints.

## Authentication

### Register

**Request:**
```bash
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (201 Created):**
```json
{
  "message": "User registered successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (409 Conflict):**
```json
{
  "error": "Email already registered"
}
```

---

### Login

**Request:**
```bash
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Response (401 Unauthorized):**
```json
{
  "error": "Invalid email or password"
}
```

---

### Get Current User

**Request:**
```bash
GET /auth/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## Conversations

### List Conversations

**Request:**
```bash
GET /conversations
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**
```json
{
  "conversations": [
    {
      "id": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "title": "How to learn TypeScript?",
      "createdAt": "2024-01-15T10:35:00.000Z",
      "updatedAt": "2024-01-15T11:20:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439013",
      "userId": "507f1f77bcf86cd799439011",
      "title": "New Conversation",
      "createdAt": "2024-01-15T09:00:00.000Z",
      "updatedAt": "2024-01-15T09:00:00.000Z"
    }
  ]
}
```

---

### Create Conversation

**Request:**
```bash
POST /conversations
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "My New Chat"
}
```

**Response (201 Created):**
```json
{
  "conversation": {
    "id": "507f1f77bcf86cd799439014",
    "userId": "507f1f77bcf86cd799439011",
    "title": "My New Chat",
    "createdAt": "2024-01-15T12:00:00.000Z",
    "updatedAt": "2024-01-15T12:00:00.000Z"
  }
}
```

---

### Get Messages

**Request:**
```bash
GET /conversations/507f1f77bcf86cd799439012/messages?limit=50
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Query Parameters:**
- `limit` (optional): Number of messages to return (default: 50)
- `before` (optional): ISO timestamp to get messages before this time

**Response (200 OK):**
```json
{
  "messages": [
    {
      "id": "507f1f77bcf86cd799439015",
      "conversationId": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "role": "user",
      "content": "How do I learn TypeScript?",
      "createdAt": "2024-01-15T10:35:00.000Z"
    },
    {
      "id": "507f1f77bcf86cd799439016",
      "conversationId": "507f1f77bcf86cd799439012",
      "userId": "507f1f77bcf86cd799439011",
      "role": "assistant",
      "content": "TypeScript is a superset of JavaScript that adds static typing. Here are some steps to learn it:\n\n1. Start with JavaScript basics\n2. Learn TypeScript fundamentals\n3. Practice with small projects\n4. Read the official documentation\n\nWould you like specific resource recommendations?",
      "createdAt": "2024-01-15T10:35:05.000Z"
    }
  ],
  "hasMore": false
}
```

---

### Send Message

**Request:**
```bash
POST /conversations/507f1f77bcf86cd799439012/messages
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "content": "What are the best TypeScript resources?"
}
```

**Response (201 Created):**
```json
{
  "userMessage": {
    "id": "507f1f77bcf86cd799439017",
    "conversationId": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "role": "user",
    "content": "What are the best TypeScript resources?",
    "createdAt": "2024-01-15T11:20:00.000Z"
  },
  "assistantMessage": {
    "id": "507f1f77bcf86cd799439018",
    "conversationId": "507f1f77bcf86cd799439012",
    "userId": "507f1f77bcf86cd799439011",
    "role": "assistant",
    "content": "Here are some excellent TypeScript resources:\n\n1. **Official Documentation** - typescriptlang.org\n2. **TypeScript Deep Dive** - Free online book\n3. **Execute Program** - Interactive exercises\n4. **Frontend Masters** - Video courses\n5. **TypeScript Playground** - Practice online\n\nI recommend starting with the official handbook and then practicing with real projects.",
    "createdAt": "2024-01-15T11:20:03.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "error": "Conversation not found"
}
```

---

## Health Check

**Request:**
```bash
GET /health
```

**Response (200 OK):**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T12:00:00.000Z",
  "uptime": 3600.5
}
```

---

## WebSocket Events

### Connection

**Client connects with JWT token:**
```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
});
```

### Events from Server

**message:new** - Emitted when a new message is created

```json
{
  "id": "507f1f77bcf86cd799439019",
  "conversationId": "507f1f77bcf86cd799439012",
  "userId": "507f1f77bcf86cd799439011",
  "role": "assistant",
  "content": "This is a new message",
  "createdAt": "2024-01-15T12:05:00.000Z"
}
```

**error** - Emitted when an error occurs

```json
{
  "message": "Authentication token required"
}
```

---

## Error Responses

### Validation Error (400)
```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email address"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

### Unauthorized (401)
```json
{
  "error": "Access token required"
}
```

### Forbidden (403)
```json
{
  "error": "Invalid or expired token"
}
```

### Not Found (404)
```json
{
  "error": "Conversation not found"
}
```

### Conflict (409)
```json
{
  "error": "Email already registered"
}
```

### Rate Limit (429)
```json
{
  "error": "Too many requests, please try again later"
}
```

### Internal Server Error (500)
```json
{
  "error": "Internal server error"
}
```

---

## cURL Examples

### Complete Flow

```bash
# 1. Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"Demo1234!"}'

# Save the token from response
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# 2. Create conversation
curl -X POST http://localhost:3000/conversations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"Test Chat"}'

# Save conversation ID from response
CONV_ID="507f1f77bcf86cd799439012"

# 3. Send message
curl -X POST http://localhost:3000/conversations/$CONV_ID/messages \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content":"Hello, AI!"}'

# 4. Get messages
curl http://localhost:3000/conversations/$CONV_ID/messages \
  -H "Authorization: Bearer $TOKEN"

# 5. Get all conversations
curl http://localhost:3000/conversations \
  -H "Authorization: Bearer $TOKEN"
```
