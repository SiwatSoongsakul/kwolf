import asyncio
from datetime import datetime
import json
import re
import secrets
from typing import Optional
import cloudinary
import cloudinary.uploader
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import gspread
from pydantic import BaseModel
from slip_scanner import extract_slip
import os
from dotenv import load_dotenv

app = FastAPI(title="KMITL KWolf Pre-order API")

load_dotenv()

# ดึงลิงก์ Frontend จาก Environment Variable (เช่น https://kwolf-preorder.vercel.app)
FRONTEND_URL = os.getenv("FRONTEND_URL", "").strip().rstrip("/")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]
if FRONTEND_URL:
    allowed_origins.append(FRONTEND_URL)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

SHEET_ID = os.getenv("SHEET_ID")
CREDENTIALS_FILE = "./credentials.json"
GOOGLE_CREDS_JSON = os.getenv("GOOGLE_CREDENTIALS_JSON")

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME"),
    api_key=os.getenv("CLOUDINARY_API_KEY"),
    api_secret=os.getenv("CLOUDINARY_API_SECRET"),
    secure=True,
)

if GOOGLE_CREDS_JSON:
    creds_dict = json.loads(GOOGLE_CREDS_JSON)
    gc = gspread.service_account_from_dict(creds_dict)
else:
    gc = gspread.service_account(filename=CREDENTIALS_FILE)
spreadsheet = gc.open_by_key(SHEET_ID)
sheet = spreadsheet.worksheet("Order")

# เปิดแท็บ Inquiries (ถ้ายังไม่ได้สร้างใน Sheet จะสร้างให้อัตโนมัติ)
try:
    inquiry_sheet = spreadsheet.worksheet("Inquiries")
except gspread.WorksheetNotFound:
    inquiry_sheet = spreadsheet.add_worksheet(title="Inquiries", rows=1000, cols=10)
    inquiry_sheet.append_row([
        "inquiry_id", "timestamp", "sender_name", "contact", "topic", "message", "status"
    ])

order_lock = asyncio.Lock()
inquiry_lock = asyncio.Lock()

existing_refs_cache = set(
    ref for ref in sheet.col_values(10)[1:] if ref and ref != "NO_QR_DETECTED"
)
current_order_count = len(sheet.col_values(1)[1:])
current_inquiry_count = len(inquiry_sheet.col_values(1)[1:])


def validate_buyer_info(
    student_id: str,
    phone: str,
    email: str,
    delivery_method: str,
    shipping_address: str,
) -> tuple[str, str, str, str, str]:
    clean_id = (student_id or "").strip()
    clean_phone = re.sub(r"[\s\-]", "", phone.strip())
    clean_email = email.strip().lower()
    clean_delivery = delivery_method.strip().lower()
    clean_address = (shipping_address or "").strip()

    if clean_id != "-" and not re.match(r"^\d{8}$", clean_id):
        raise HTTPException(
            status_code=400,
            detail="รหัสนักศึกษาต้องเป็นตัวเลข 8 หลัก (กรณีบุคคลทั่วไปให้ใส่ -)",
        )

    if not re.match(r"^0[689]\d{8}$", clean_phone):
        raise HTTPException(
            status_code=400,
            detail="เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09)",
        )

    if not re.match(r"^[^\s@]+@[^\s@]+\.[^\s@]+$", clean_email):
        raise HTTPException(
            status_code=400,
            detail="รูปแบบอีเมลไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง",
        )

    if clean_delivery not in ("pickup", "shipping"):
        raise HTTPException(
            status_code=400,
            detail="วิธีรับสินค้าไม่ถูกต้อง (ต้องเป็น pickup หรือ shipping)",
        )

    if clean_delivery == "shipping":
        if len(clean_address) < 10 or clean_address == "-":
            raise HTTPException(
                status_code=400,
                detail="กรุณากรอกที่อยู่สำหรับจัดส่งพัสดุให้ครบถ้วน (อย่างน้อย 10 ตัวอักษร)",
            )
    else:
        clean_address = "-"

    return clean_id, clean_phone, clean_email, clean_delivery, clean_address


SHIRT_BASE_PRICE = 359
SHIPPING_FEE = 50
SIZE_EXTRA_PRICES = {
    "XS": 0, "S": 0, "M": 0, "L": 0, "XL": 0, "2XL": 0,
    "3XL": 20, "4XL": 20, "5XL": 20,
    "6XL": 50, "7XL": 50, "8XL": 50, "9XL": 50, "10XL": 50,
}


def get_bulk_base_price(total_qty: int) -> int:
    """คำนวณราคาฐานต่อตัวตามจำนวนรวมในออเดอร์ (Bulk Order Pricing)"""
    if total_qty >= 10:
        return 325
    if total_qty >= 5:
        return 335
    if total_qty >= 3:
        return 340
    return SHIRT_BASE_PRICE


def calculate_expected_total(items_list: list, delivery_method: str) -> int:
    total_qty = sum(int(item.get("qty", 0)) for item in items_list)
    if total_qty <= 0:
        raise ValueError("จำนวนเสื้อต้องมากกว่า 0")

    base_price = get_bulk_base_price(total_qty)
    subtotal = 0

    for item in items_list:
        size = str(item.get("size", "")).strip().upper()
        qty = int(item.get("qty", 0))
        shirt_num = str(item.get("number", "-")).strip()

        if size not in SIZE_EXTRA_PRICES:
            raise ValueError(f"ไซส์เสื้อไม่ถูกต้อง: {size}")
        if qty <= 0:
            raise ValueError("จำนวนเสื้อต้องมากกว่า 0")
        if shirt_num != "-" and not re.match(r"^\d{1,3}$", shirt_num):
            raise ValueError("เบอร์สกรีนต้องเป็นตัวเลข 1-3 หลักเท่านั้น")

        unit_price = base_price + SIZE_EXTRA_PRICES[size]
        subtotal += unit_price * qty

    shipping = SHIPPING_FEE if delivery_method == "shipping" else 0
    return subtotal + shipping


@app.post("/api/orders")
async def create_order(
    student_id: str = Form(...),
    full_name: str = Form(...),
    phone: str = Form(...),
    email: str = Form(...),
    delivery_method: str = Form("pickup"),
    shipping_address: str = Form("-"),
    items_json: str = Form(...),
    total_price: int = Form(...),
    slip_file: UploadFile = File(...),
):
    global current_order_count

    (
        clean_student_id,
        clean_phone,
        clean_email,
        clean_delivery,
        clean_address,
    ) = validate_buyer_info(
        student_id, phone, email, delivery_method, shipping_address
    )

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
        expected_total = calculate_expected_total(items_list, clean_delivery)
    except Exception as e:
        raise HTTPException(
            status_code=400, detail=f"ข้อมูลรายการสินค้าไม่ถูกต้อง: {str(e)}"
        )

    if total_price != expected_total:
        raise HTTPException(
            status_code=400,
            detail=f"ยอดชำระไม่ตรงกับราคาสินค้าจริง (ยอดที่ถูกต้องคือ {expected_total:,} บาท)",
        )

    img_bytes = await slip_file.read()
    # ส่ง expected_amount=float(total_price) และเช็ก key "valid_qr" ตาม slip_scanner.py
    slip = extract_slip(img_bytes, float(total_price))

    is_valid_qr = slip.get("valid_qr", False)
    ref_id = slip.get("ref_id") or "NO_QR_DETECTED"
    ocr_amount = slip.get("ocr_amount")

    # 1. กรณีไม่พบ Mini-QR Code ของสลิปธนาคาร
    if not is_valid_qr:
        raise HTTPException(
            status_code=400,
            detail="ไม่พบ QR Code บนสลิป กรุณาอัปโหลดรูปสลิปธนาคารต้นฉบับที่ชัดเจน",
        )

    # 2. กรณีสลิปซ้ำ
    if ref_id in existing_refs_cache:
        raise HTTPException(
            status_code=400,
            detail="สลิปนี้ถูกใช้ไปแล้ว (Duplicated Slip)",
        )

    # 3. กรณีอ่านยอดเงินไม่ออก หรือยอดเงินไม่ตรงกับราคาที่ต้องชำระ
    if not slip.get("amount_match"):
        detected_text = f"{ocr_amount:,.2f} บาท" if ocr_amount is not None else "ไม่สามารถอ่านยอดเงินได้"
        raise HTTPException(
            status_code=400,
            detail=f"ยอดเงินในสลิปไม่ตรงกับยอดชำระ (ยอดที่ต้องชำระ {total_price:,} บาท / ตรวจพบบนสลิป: {detected_text})",
        )

    payment_status = "VERIFIED"

    upload_res = cloudinary.uploader.upload(
        img_bytes,
        folder="club_shirt_slips",
        transformation=[
            {"width": 1000, "crop": "limit"},
            {"quality": "auto:good", "fetch_format": "auto"},
        ],
    )
    slip_url = upload_res["secure_url"]

    async with order_lock:
        if is_valid_qr and ref_id in existing_refs_cache:
            raise HTTPException(status_code=400, detail="Duplicated Slip (สลิปนี้ถูกใช้ไปแล้ว)")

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
            ocr_amount,        # K: ocr_amount
            payment_status,    # L: payment_status
            "UNCLAIMED",       # M: pickup_status
            clean_email,       # N: email
            clean_delivery,    # O: delivery_method
            clean_address,     # P: shipping_address
        ]
        sheet.append_row(new_row)

        if is_valid_qr:
            existing_refs_cache.add(ref_id)

    return {
        "message": "Complete",
        "order_id": order_id,
        "track_id": track_id,
        "timestamp": timestamp,
        "student_id": clean_student_id,
        "full_name": clean_name,
        "email": clean_email,
        "delivery_method": clean_delivery,
        "shipping_address": clean_address,
        "items": items_list,
        "total_price": total_price,
        "payment_status": payment_status,
        "pickup_status": "UNCLAIMED",
    }


@app.get("/api/orders/{order_id}")
def get_order_receipt(order_id: str, track_id: Optional[str] = None):
    all_records = sheet.get_all_records()
    target_oid = order_id.strip().upper()

    for row in all_records:
        row_oid = str(row.get("order_id", "")).strip().upper()
        if row_oid == target_oid:
            if track_id and str(row.get("track_id", "")).strip() != track_id.strip():
                raise HTTPException(
                    status_code=404,
                    detail="Track ID ไม่ถูกต้องสำหรับเลขที่คำสั่งซื้อนี้",
                )

            phone_str = str(row.get("phone", "")).strip()
            masked_phone = (
                f"xxx-xxx-{phone_str[-4:]}" if len(phone_str) >= 4 else phone_str
            )

            try:
                raw_items = str(row.get("items_json", "")).strip()
                items = json.loads(raw_items) if raw_items else []
            except Exception:
                items = []

            return {
                "order_id": row["order_id"],
                "track_id": row["track_id"],
                "timestamp": row["timestamp"],
                "student_id": row["student_id"],
                "full_name": row["full_name"],
                "phone": masked_phone,
                "email": row.get("email", "-"),
                "delivery_method": row.get("delivery_method", "pickup"),
                "shipping_address": row.get("shipping_address", "-"),
                "items": items,
                "total_price": row["total_price"],
                "payment_status": row["payment_status"],
                "pickup_status": row["pickup_status"],
            }

    raise HTTPException(
        status_code=404,
        detail="ไม่พบข้อมูลคำสั่งซื้อที่ระบุ กรุณาตรวจสอบเลข Order ID อีกครั้ง",
    )


class TrackRequest(BaseModel):
    order_id: Optional[str] = None
    student_id: Optional[str] = None
    phone_last4: Optional[str] = None


@app.post("/api/track")
def track_order(req: TrackRequest):
    all_records = sheet.get_all_records()
    matched_orders = []

    # โหมดที่ 1 (หลัก): ค้นหาด้วยเลข Order ID
    if req.order_id and req.order_id.strip():
        clean_oid = req.order_id.strip().upper()
        if not re.match(r"^ORD-\d{3,}$", clean_oid):
            raise HTTPException(
                status_code=400,
                detail="รูปแบบเลข Order ID ไม่ถูกต้อง (ตัวอย่างเช่น ORD-001)",
            )
        for row in all_records:
            if str(row.get("order_id", "")).strip().upper() == clean_oid:
                matched_orders.append(_format_track_record(row))

    # โหมดที่ 2 (สำรอง): ค้นหาด้วยรหัสนักศึกษา 8 หลัก + เบอร์โทร 4 ตัวท้าย
    elif req.student_id and req.phone_last4:
        clean_id = req.student_id.strip()
        clean_last4 = req.phone_last4.strip()

        if not re.match(r"^\d{8}$", clean_id) or not re.match(r"^\d{4}$", clean_last4):
            raise HTTPException(
                status_code=400,
                detail="รูปแบบรหัสนักศึกษา (8 หลัก) หรือเลขท้ายเบอร์โทร (4 หลัก) ไม่ถูกต้อง",
            )

        for row in all_records:
            s_id = str(row.get("student_id", "")).strip()
            phone = str(row.get("phone", "")).strip()
            if s_id == clean_id and phone.endswith(clean_last4):
                matched_orders.append(_format_track_record(row))
    else:
        raise HTTPException(
            status_code=400,
            detail="กรุณาระบุเลข Order ID หรือระบุรหัสนักศึกษาพร้อมเบอร์โทร 4 ตัวท้าย",
        )

    if not matched_orders:
        raise HTTPException(
            status_code=404,
            detail="ไม่พบคำสั่งซื้อที่ตรงกับข้อมูลที่ระบุ",
        )

    return {"orders": matched_orders}


def _format_track_record(row: dict) -> dict:
    try:
        items = json.loads(row.get("items_json", "[]"))
    except Exception:
        items = []

    return {
        "order_id": row["order_id"],
        "track_id": row["track_id"],
        "timestamp": row["timestamp"],
        "student_id": row["student_id"],
        "full_name": row["full_name"],
        "email": row.get("email", "-"),
        "delivery_method": row.get("delivery_method", "pickup"),
        "shipping_address": row.get("shipping_address", "-"),
        "items": items,
        "total_price": row["total_price"],
        "payment_status": row["payment_status"],
        "pickup_status": row["pickup_status"],
    }


class InquiryRequest(BaseModel):
    sender_name: str
    contact: str
    topic: str
    message: str


@app.post("/api/inquiries")
async def create_inquiry(req: InquiryRequest):
    global current_inquiry_count

    clean_sender = req.sender_name.strip()
    clean_contact = req.contact.strip()
    clean_topic = req.topic.strip()
    clean_msg = req.message.strip()

    if len(clean_sender) < 2 or len(clean_contact) < 3 or len(clean_msg) < 5:
        raise HTTPException(
            status_code=400,
            detail="กรุณากรอกข้อมูลชื่อ ช่องทางติดต่อ และรายละเอียดข้อความให้ครบถ้วน",
        )

    async with inquiry_lock:
        current_inquiry_count += 1
        inquiry_id = f"INQ-{current_inquiry_count:03d}"
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        inquiry_sheet.append_row([
            inquiry_id,
            timestamp,
            clean_sender,
            clean_contact,
            clean_topic,
            clean_msg,
            "UNREAD",
        ])

    return {
        "message": "ส่งข้อความสอบถามเรียบร้อยแล้ว",
        "inquiry_id": inquiry_id,
    }


@app.get("/")
def health_check():
    return {"status": "ok", "service": "KMITL KWolf Pre-order API"}