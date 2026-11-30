import fastapi
from fastapi.middleware.cors import CORSMiddleware

from app.routes.course import router as course_router
from app.routes.predict import router as predict_router

app = fastapi.FastAPI()

# --- CORS cho Vite dev ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(course_router)
app.include_router(predict_router)