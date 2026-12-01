from datetime import datetime
import json
import secrets
import cloudinary
import cloudinary.uploader
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import gspread
from pydantic import BaseModel
from slip_scanner import extract_slip_info

app = FastAPI(title="KMITL KWolf Pre-order API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

