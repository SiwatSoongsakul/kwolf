import asyncio
from datetime import datetime
import json
import re
import secrets
import cloudinary
import cloudinary.uploader
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import gspread
from pydantic import BaseModel
from slip_scanner import extract_slip

app = FastAPI(title="KMITL KWolf Pre-order API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SHEET_ID = "1lTn6BCPtcULrI0zfOEyjNhOt4_xof99CB4jTeuq6wS8"
CREDENTIALS_FILE = "./credentials.json"

cloudinary.config(
    cloud_name="j1gcyvgv",
    api_key="848887598892475",
    api_secret="dVlGTNPs9-aXcc2rZBw-EyZKpM4",
    secure=True,
)

gc = gspread.service_account(filename=CREDENTIALS_FILE)
sheet = gc.open_by_key(SHEET_ID).worksheet("Order")

order_lock = asyncio.Lock()
existing_refs_cache = set(
    ref for ref in sheet.col_values(10)[1:] if ref and ref != "NO_QR_DETECTED"
)
current_order_count = len(sheet.col_values(1)[1:])

def validate_buyer_info(student_id: str, phone: str) -> tuple[str, str]:
    clean_id = student_id.strip()
    clean_phone = re.sub(r"[\s\-]", "", phone.strip())
    if not re.match(r"^\d{8}$", clean_id):
        raise HTTPException(
            status_code=400,
            detail="รหัสนักศึกษาไม่ถูกต้อง (ต้องเป็นตัวเลข 8 หลัก เช่น 67010123)",
        )

    if not re.match(r"^0[689]\d{8}$", clean_phone):
        raise HTTPException(
            status_code=400,
            detail="เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09)",
        )

    return clean_id, clean_phone

@app.post("/api/orders")
async def create_order(
    student_id: str = Form(...),
    full_name: str = Form(...),
    phone: str = Form(...),
    items_json: str = Form(...),
    total_price: int = Form(...),
    slip_file: UploadFile = File(...),
):
    global current_order_count

    clean_student_id, clean_phone = validate_buyer_info(student_id, phone)
    clean_name = full_name.strip()
    if len(clean_name) < 2:
        raise HTTPException(status_code=400, detail="กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง")

    try:
        items_list = json.loads(items_json)
        if not isinstance(items_list, list) or len(items_list) == 0:
            raise ValueError("Empty Order")
        for item in items_list:
            if not all(k in item for k in ("style", "size", "name", "number", "qty")):
                raise ValueError("Info must have style, size, name, number, qty")
    except Exception as e:
        raise HTTPException(
            status_code=400, detail=f"JSON format invalid: {str(e)}"
        )
    img_bytes = await slip_file.read()
    slip = extract_slip(img_bytes)

    ref_id = slip["ref_id"] or "NO_QR_DETECTED"
    ocr_amount = slip["ocr_amount"] if slip["ocr_amount"] is not None else "OCR_FAILED"
    payment_status = "PENDING"

    if slip["valid"]:
        if ref_id in existing_refs_cache:
            raise HTTPException(status_code=400, detail="Duplicated Slip")
        if slip["amount_match"]:
            payment_status = "VERIFIED"
        else:
            # QR จริง แต่ยอดเงินไม่ตรง (เช่น โอนขาด/เกิน หรือ OCR อ่านเพี้ยน) -> ให้แอดมินเช็ก
            payment_status = "AMOUNT_MISMATCH"
        
        payment_status = "QR_VERIFIED"

    upload_res = cloudinary.uploader.upload(
        img_bytes, folder="club_shirt_slips"
    )
    slip_url = upload_res["secure_url"]

    async with order_lock:
        if slip["valid"] and ref_id in existing_refs_cache:
            raise HTTPException(status_code=400, detail="Duplicated Slip")

        current_order_count += 1
        order_id = f"ORD-{current_order_count:03d}"
        track_id = secrets.token_hex(3)
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        new_row = [
            order_id,          # A: order_id
            track_id,          # B: track_id
            timestamp,         # C: timestamp
            clean_student_id,  # D: student_id
            clean_name,        # E: full_name
            clean_phone,       # F: phone
            items_json,        # G: items_json
            total_price,       # H: total_price
            slip_url,          # I: slip_url
            ref_id,            # J: slip_ref_id
            ocr_amount,       # K: ocr_amount
            payment_status,    # L: payment_status
            "UNCLAIMED",       # M: pickup_status
        ]
        sheet.append_row(new_row)

        if slip["valid"]:
            existing_refs_cache.add(ref_id)

    return {
        "message": "Complete",
        "order_id": order_id,
        "track_id": track_id,
        "payment_status": payment_status,
    }

@app.get("/api/orders/{order_id}")
def get_order_receipt(order_id: str, track_id: str):
    ...
class TrackRequest(BaseModel):
    student_id: str
    phone_last4: str


@app.post("/api/track")
def track_order(req: TrackRequest):
    ...