import re
import cv2
import numpy as np
from pyzbar.pyzbar import decode
from rapidocr_onnxruntime import RapidOCR

# โหลดโมเดล OCR แค่ครั้งเดียวตอนเริ่มต้นเซิร์ฟเวอร์
ocr_engine = RapidOCR()


def extract_amount_from_text(ocr_texts: list[str], expected_amount: float) -> float | None:
    """ค้นหาตัวเลขยอดเงิน (ที่มีทศนิยม .00) จากข้อความที่ OCR อ่านได้"""
    detected_amounts = []

    for text in ocr_texts:
        # หาตัวเลขรูปแบบเงิน เช่น 250.00 หรือ 1,250.00
        matches = re.findall(r"\b\d{1,3}(?:,\d{3})*\.\d{2}\b", text)
        for m in matches:
            val = float(m.replace(",", ""))
            if val > 0:
                detected_amounts.append(val)

    if not detected_amounts:
        return None

    # เช็กว่ามียอดเงินใดในสลิปที่ตรงกับราคาที่ต้องจ่าย (total_price) หรือไม่
    for val in detected_amounts:
        if abs(val - expected_amount) < 0.01:
            return val

    # ถ้าไม่มียอดที่ตรงเลย คืนค่ายอดเงินแรกที่เจอ (มักจะเป็นยอดโอนหลักบนสลิป)
    return detected_amounts[0]


def extract_slip(image_bytes: bytes, expected_amount: float) -> dict:
    """อ่านทั้ง Mini-QR Code และตรวจสอบยอดเงินบนสลิป"""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"valid_qr": False, "ref_id": None, "ocr_amount": None, "amount_match": False}

    # --- 1. อ่าน Mini-QR Code ---
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    decoded_objects = decode(gray)

    if not decoded_objects:
        _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        decoded_objects = decode(thresh)

    valid_qr = False
    ref_id = None
    for obj in decoded_objects:
        qr_data = obj.data.decode("utf-8")
        if qr_data.startswith("00") and len(qr_data) > 30:
            valid_qr = True
            ref_id = qr_data[:45]
            break

    # --- 2. อ่านยอดเงินด้วย RapidOCR ---
    ocr_result, _ = ocr_engine(img)
    ocr_texts = [line[1] for line in ocr_result] if ocr_result else []

    detected_amount = extract_amount_from_text(ocr_texts, expected_amount)
    amount_match = (
        detected_amount is not None
        and abs(detected_amount - expected_amount) < 0.01
    )

    return {
        "valid_qr": valid_qr,
        "ref_id": ref_id,
        "ocr_amount": detected_amount,
        "amount_match": amount_match,
    }