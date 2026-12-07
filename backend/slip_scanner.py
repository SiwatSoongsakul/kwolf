import re
import cv2
import numpy as np
from rapidocr_onnxruntime import RapidOCR

# โหลดโมเดล OCR แค่ครั้งเดียวตอนเริ่มต้นเซิร์ฟเวอร์
ocr_engine = RapidOCR()
qr_detector = cv2.QRCodeDetector()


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


def _scan_qr_opencv(img: np.ndarray) -> str | None:
    """ใช้ OpenCV QRCodeDetector อ่านข้อมูล QR Code จากหลายรูปแบบภาพ"""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    _, thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # ลองอ่านจากภาพต้นฉบับ, ภาพขาวดำ และภาพ Threshold ตามลำดับ
    candidates = [img, gray, thresh]

    # กรณีรูปสลิปขนาดใหญ่มากจากหน้าจอมือถือ ลองย่อขนาดลง 50% ช่วยให้จับ Mini-QR ง่ายขึ้น
    h, w = gray.shape[:2]
    if max(h, w) > 1200:
        resized = cv2.resize(gray, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
        candidates.append(resized)

    for candidate in candidates:
        # รองรับกรณีมีหลาย QR ในภาพเดียว (เช่น QR รับเงิน + Mini-QR ตรวจสอบสลิป)
        retval, decoded_info, _, _ = qr_detector.detectAndDecodeMulti(candidate)
        if retval and decoded_info:
            for data in decoded_info:
                if data and data.startswith("00") and len(data) > 30:
                    return data

        # Fallback: อ่านแบบ QR เดี่ยว
        single_data, _, _ = qr_detector.detectAndDecode(candidate)
        if single_data and single_data.startswith("00") and len(single_data) > 30:
            return single_data

    return None


def extract_slip(image_bytes: bytes, expected_amount: float) -> dict:
    """อ่านทั้ง Mini-QR Code และตรวจสอบยอดเงินบนสลิป"""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {"valid_qr": False, "ref_id": None, "ocr_amount": None, "amount_match": False}

    # --- 1. อ่าน Mini-QR Code ด้วย OpenCV ---
    qr_data = _scan_qr_opencv(img)
    valid_qr = qr_data is not None
    ref_id = qr_data[:45] if valid_qr else None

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