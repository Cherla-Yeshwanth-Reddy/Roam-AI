# RoamAI API Documentation

## Base URL
```
http://127.0.0.1:1986
```

## Authentication
Most endpoints require a JWT token. Include it in the Authorization header:
```
Authorization: Bearer <your_token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/api/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "secure_password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully"
}
```

---

### Login
**POST** `/api/auth/login`

Authenticate and receive access token.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "secure_password123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "role": "user",
  "username": "john_doe"
}
```

---

## ✈️ Trip Management Endpoints

### Generate Trip
**POST** `/api/trips/generate`

Generate a personalized trip itinerary using AI. Implements smart caching.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "source": "New York, USA",
  "destination": "Tokyo, Japan",
  "startDate": "2026-03-15",
  "days": 7,
  "interests": ["food", "history", "shopping"]
}
```

**Response:**
```json
{
  "itinerary": [
    {
      "day": 1,
      "date": "2026-03-15",
      "theme": "Arrival & Exploration",
      "morning": {
        "place": "Senso-ji Temple",
        "desc": "Visit Tokyo's oldest temple..."
      },
      "afternoon": {
        "place": "Nakamise Shopping Street",
        "desc": "Browse traditional shops..."
      },
      "evening": {
        "place": "Tokyo Skytree",
        "desc": "Enjoy panoramic city views..."
      }
    }
  ],
  "packing_list": {
    "Clothing": ["Light jacket", "Comfortable shoes"],
    "Gadgets": ["Phone charger", "Camera"]
  },
  "budget_breakdown": {
    "budget_traveler": "$50-80/day",
    "standard_traveler": "$150-200/day",
    "luxury_traveler": "$400+/day"
  },
  "local_tips": {
    "survival_phrase": "Arigatou gozaimasu (Thank you)",
    "emergency_police": "110"
  },
  "local_food": [
    {
      "dish": "Ramen",
      "price": "$8-12",
      "desc": "Rich noodle soup with various toppings"
    }
  ],
  "cached": false
}
```

---

### Save Trip
**POST** `/api/trips/save`

Manually save a trip to your account.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "destination": "Tokyo, Japan",
  "itinerary": [...],
  "packing_list": {...},
  "budget_breakdown": {...},
  "local_tips": {...},
  "local_food": [...]
}
```

**Response:**
```json
{
  "message": "Trip saved successfully",
  "trip_id": "507f1f77bcf86cd799439011"
}
```

---

### Get My Trips
**GET** `/api/trips/my-trips`

Retrieve all trips saved by the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "username": "john_doe",
    "destination": "Tokyo, Japan",
    "duration_days": 7,
    "itinerary": [...],
    "created_at": "2026-02-01T18:00:00Z"
  }
]
```

---

### Delete Trip
**DELETE** `/api/trips/{trip_id}`

Delete a specific trip.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "message": "Trip deleted successfully"
}
```

---

## 🤖 AI Assistant Endpoints

### Tour Guide Chat
**POST** `/api/assistant/guide`

Ask questions about your trip to the AI tour guide.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "question": "What are the best local dishes to try?",
  "itinerary": [...]
}
```

**Response:**
```json
{
  "reply": "Based on your itinerary, I recommend trying..."
}
```

---

### Translate Text
**POST** `/api/assistant/translate`

Translate text to a target language.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "text": "Hello, how are you?",
  "target_lang": "ja-JP"
}
```

**Response:**
```json
{
  "translated_text": "こんにちは、お元気ですか？"
}
```

---

## 👑 Admin Endpoints

### Get All Users
**GET** `/api/admin/users`

Retrieve all users (admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
[
  {
    "id": "1",
    "username": "john_doe",
    "role": "user",
    "created_at": "2026-01-15T10:00:00Z"
  }
]
```

---

### Delete User
**DELETE** `/api/admin/users/{username}`

Delete a user account (admin only).

**Headers:**
```
Authorization: Bearer <admin_token>
```

**Response:**
```json
{
  "message": "User deleted successfully"
}
```

---

## 🎨 UI Endpoints

### Get Theme Configuration
**GET** `/api/ui/theme`

Retrieve current theme settings.

**Response:**
```json
{
  "colors": {
    "page_background": "bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900",
    "card_bg": "bg-white/10 backdrop-blur-xl",
    "card_text": "text-white"
  },
  "radius": "rounded-3xl",
  "radius_sm": "rounded-xl"
}
```

---

## Error Responses

All endpoints may return the following error formats:

### 400 Bad Request
```json
{
  "detail": "Missing required fields"
}
```

### 401 Unauthorized
```json
{
  "detail": "Invalid credentials"
}
```

### 404 Not Found
```json
{
  "detail": "Trip not found or not authorized"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Internal server error"
}
```

---

## Interactive API Documentation

Visit these URLs when the server is running:
- **Swagger UI**: http://127.0.0.1:1986/api/docs
- **ReDoc**: http://127.0.0.1:1986/api/redoc
