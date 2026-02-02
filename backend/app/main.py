from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, trips, admin, tour_assistant, images 
from app.theme_config import get_theme_config
from app.database import create_indexes

# Initialize FastAPI app with metadata
app = FastAPI(
    title="RoamAI API",
    description="AI-Powered Travel Planning Platform",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS Configuration
# Allow frontend to communicate with backend
origins = [
    "http://localhost:2006",
    "http://127.0.0.1:2006",
    "http://localhost:5173",  # Vite default port
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event to create database indexes
@app.on_event("startup")
async def startup_event():
    """Create database indexes on startup for optimized queries"""
    await create_indexes()

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(trips.router, prefix="/api/trips", tags=["Trips"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(tour_assistant.router, prefix="/api/assistant", tags=["Assistant"])
app.include_router(images.router, prefix="/api/images", tags=["Images"])

@app.get("/api/ui/theme")
def get_app_theme():
    """Get current theme configuration"""
    return get_theme_config()

@app.get("/")
def home():
    """Health check endpoint"""
    return {
        "message": "RoamAI API is running 🚀",
        "version": "1.0.0",
        "docs": "/api/docs"
    }