# 🌍 RoamAI - AI-Powered Travel Planner

> Your intelligent travel companion that creates personalized trip itineraries using advanced AI technology.

![RoamAI Banner](https://img.shields.io/badge/AI-Powered-blue) ![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react) ![FastAPI](https://img.shields.io/badge/FastAPI-Latest-009688?logo=fastapi) ![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)

## ✨ Features

### 🎯 Core Functionality
- **AI Trip Generation** - Personalized day-by-day itineraries powered by Google Gemini AI
- **Smart Caching** - Instant retrieval of previously generated trips
- **Interest-Based Planning** - Customize trips based on food, adventure, history, nature, and more
- **Multi-Day Support** - Plan trips from 1 to 30 days

### 🤖 AI Assistant
- **Tour Guide Chat** - Ask questions about your destination in real-time
- **Voice Translator** - Supports 18+ languages including 10 Indian languages
- **Speech-to-Text** - Voice input for hands-free interaction
- **Text-to-Speech** - AI responds with natural voice output

### 📊 Trip Details
- **Budget Breakdown** - Estimates for budget, standard, and luxury travelers
- **Packing Lists** - AI-generated essentials based on destination and weather
- **Local Food Guide** - Discover authentic dishes with prices and descriptions
- **Survival Info** - Emergency numbers and essential local phrases
- **Google Maps Integration** - Direct links to all recommended locations
- **Image Preview** - Quick access to Google Images for each destination

### 💾 Data Management
- **Save Trips** - Store your itineraries to your personal account
- **PDF Export** - Download professional trip documents
- **Trip History** - Access all your saved trips anytime
- **Interactive Checklist** - Track packing progress with checkboxes

### 🎨 User Experience
- **Modern UI** - Glassmorphism design with smooth animations
- **Dark Theme** - Eye-friendly gradient backgrounds
- **Responsive Design** - Works seamlessly on desktop and mobile
- **Currency Converter** - Real-time exchange rates for trip budgeting
- **Animated Bot Assistant** - Interactive robot with multiple states (idle, thinking, speaking)

## 🛠️ Tech Stack

### Frontend
- **React 18.2** - Modern UI library
- **Vite** - Lightning-fast build tool
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Utility-first styling
- **Three.js & React Three Fiber** - 3D graphics capabilities
- **Axios** - HTTP client
- **jsPDF & html-to-image** - PDF generation
- **Lucide React** - Icon library

### Backend
- **FastAPI** - High-performance Python web framework
- **MongoDB** - NoSQL database for flexible data storage
- **Google Gemini AI** - Advanced language model for trip generation
- **JWT Authentication** - Secure user sessions
- **Uvicorn** - ASGI server

## 📋 Prerequisites

- **Node.js** 16+ and npm
- **Python** 3.8+
- **MongoDB** (local or Atlas)
- **Google Gemini API Key** ([Get it here](https://makersuite.google.com/app/apikey))

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd RoamAI
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and Gemini API keys

# Start the backend server
python run.py
```

Backend will run on **http://127.0.0.1:1986**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env if needed (default points to localhost:1986)

# Start the development server
npm run dev
```

Frontend will run on **http://localhost:2006**

### 4. Access the Application

Open your browser and navigate to **http://localhost:2006**

## 🔐 Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=trip_planner_db
JWT_SECRET=your-secret-key-here
GEMINI_API_KEYS=your-gemini-api-key-1,your-gemini-api-key-2
```

### Frontend (.env)
```env
VITE_API_URL=http://127.0.0.1:1986
```

## 📁 Project Structure

```
RoamAI/
├── backend/
│   ├── app/
│   │   ├── core/          # Security, config utilities
│   │   ├── db/            # Database configuration
│   │   ├── models/        # Data models
│   │   ├── routes/        # API endpoints
│   │   │   ├── auth.py    # Authentication routes
│   │   │   ├── trips.py   # Trip management
│   │   │   ├── admin.py   # Admin panel
│   │   │   └── tour_assistant.py  # AI assistant
│   │   ├── services/      # Business logic
│   │   ├── main.py        # FastAPI app
│   │   └── database.py    # DB connection
│   ├── run.py             # Server entry point
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/           # API client
│   │   ├── components/    # Reusable components
│   │   │   ├── AdminPanel.jsx
│   │   │   ├── MyTrips.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── TourAssistant.jsx
│   │   │   ├── TripForm.jsx
│   │   │   └── login.jsx
│   │   ├── context/       # React context (theme)
│   │   ├── pages/         # Route pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Home.jsx
│   │   │   └── TripResults.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🎮 Usage Guide

### Creating Your First Trip

1. **Register/Login** - Create an account or sign in
2. **Enter Details** - Fill in source, destination, dates, and duration
3. **Select Interests** - Choose your travel preferences (food, adventure, etc.)
4. **Generate Trip** - Click "Generate My Dream Trip" and wait for AI magic
5. **Explore Results** - View itinerary, budget, packing list, and local food
6. **Save or Export** - Save to your account or download as PDF

### Using the AI Assistant

1. Click the **animated robot** in the bottom-right corner
2. Choose **Ask Guide** for trip-related questions
3. Choose **Voice Translator** for real-time translation
4. Use the microphone button for voice input

### Managing Trips

- **My Trips** - View all saved trips from the dashboard
- **Delete Trips** - Remove unwanted itineraries
- **Re-generate** - Cached trips load instantly

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - User login

### Trips
- `POST /api/trips/generate` - Generate new trip (with smart caching)
- `POST /api/trips/save` - Save trip manually
- `GET /api/trips/my-trips` - Get user's saved trips
- `DELETE /api/trips/{trip_id}` - Delete a trip

### AI Assistant
- `POST /api/assistant/guide` - Chat with tour guide
- `POST /api/assistant/translate` - Translate text

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `DELETE /api/admin/users/{username}` - Delete user (admin only)

### Theme
- `GET /api/ui/theme` - Get current theme configuration

## 🎨 Features in Detail

### Smart Caching System
RoamAI automatically saves generated trips to your account. When you request the same destination and duration again, it instantly retrieves the cached version instead of calling the AI, saving time and API costs.

### Auto-Upgrade Mechanism
Older trips missing new features (like map links or images) are automatically upgraded when accessed, ensuring all your trips have the latest enhancements.

### Voice Translation Flow
1. System asks: "Which language are you speaking?"
2. You respond with language name (e.g., "Hindi")
3. System asks: "Translate to which language?"
4. You respond with target language (e.g., "English")
5. System listens in your source language
6. AI translates and speaks the result in target language

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check if port 1986 is available
- Verify Gemini API keys are valid

### Frontend won't connect
- Confirm backend is running on port 1986
- Check CORS settings in backend/app/main.py
- Verify .env file has correct API URL

### Voice features not working
- Use **Google Chrome** (required for Web Speech API)
- Allow microphone permissions
- Check internet connection for speech services

## 🤝 Contributing

This is a portfolio project. Feedback and suggestions are welcome!

## 📄 License

This project is created for educational and portfolio purposes.

## 👨‍💻 Developer

Created with ❤️ by Yeshwanth Reddy

---

**⭐ If you found this project interesting, please star the repository!**
