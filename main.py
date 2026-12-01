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

SHEET_ID = "1lTn6BCPtcULrI0zfOEyjNhOt4_xof99CB4jTeuq6wS8"
CREDENTIALS_FILE = "./credentials.json"

SCOPES = [
    "https://www.googleapis.com/auth/spreadsheets"
]

cloudinary.config(
    cloud_name="j1gcyvgv",
    api_key="848887598892475",
    api_secret="dVlGTNPs9-aXcc2rZBw-EyZKpM4",
    secure=True,
)

gc = gspread.service_account(filename=CREDENTIALS_FILE)
sheet = gc.open_by_key(SHEET_ID).worksheet("Order")

@app.post("/api/orders")
async def create_order():
    ...

@app.get("/api/orders/{order_id}")
def get_order_receipt(order_id, track_id):
    ...

class TrackRequest(BaseModel):
    student_id: str
    phone_last4: str

@app.post("/api/track")
def track_order(req: TrackRequest):
    ...