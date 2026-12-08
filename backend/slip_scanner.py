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
        matches = re.findall(r"\b\d{1,3}(?:,\d{3})*\.\d{2}\b", text)
        for m in matches:
            val = float(m.replace(",", ""))
            if val > 0:
                detected_amounts.append(val)

    if not detected_amounts:
        return None

    for val in detected_amounts:
        if abs(val - expected_amount) < 0.01:
            return val

    return detected_amounts[0]


def _resize_max_width(img: np.ndarray, max_width: int = 800) -> np.ndarray:
    """ย่อความกว้างภาพให้ไม่เกิน max_width เพื่อเร่งความเร็ว OCR และ QR Detector"""
    h, w = img.shape[:2]
    if w <= max_width:
        return img
    scale = max_width / float(w)
    new_h = int(h * scale)
    return cv2.resize(img, (max_width, new_h), interpolation=cv2.INTER_AREA)


def _scan_qr_opencv(small_img: np.ndarray, orig_img: np.ndarray) -> str | None:
    """สแกน QR Code จากภาพขนาดย่อก่อน (ไวมาก) หากไม่เจอค่อยลองภาพต้นฉบับ"""
    small_gray = cv2.cvtColor(small_img, cv2.COLOR_BGR2GRAY)
    _, small_thresh = cv2.threshold(
        small_gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU
    )

    # 1. ลองจากภาพที่ย่อแล้วก่อน (ประมวลผลเร็วกว่าภาพเต็ม 3-4 เท่า)
    candidates = [small_img, small_gray, small_thresh]

    # 2. หากภาพต้นฉบับมีขนาดต่างจากภาพย่อ ให้ใส่ไว้เป็นตัวเลือกสำรองท้ายสุด
    if orig_img.shape[1] != small_img.shape[1]:
        candidates.append(orig_img)

    for candidate in candidates:
        retval, decoded_info, _, _ = qr_detector.detectAndDecodeMulti(candidate)
        if retval and decoded_info:
            for data in decoded_info:
                if data and data.startswith("00") and len(data) > 30:
                    return data

        single_data, _, _ = qr_detector.detectAndDecode(candidate)
        if single_data and single_data.startswith("00") and len(single_data) > 30:
            return single_data

    return None


def extract_slip(image_bytes: bytes, expected_amount: float) -> dict:
    """อ่านทั้ง Mini-QR Code และตรวจสอบยอดเงินบนสลิปด้วยความเร็วสูง"""
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        return {
            "valid_qr": False,
            "ref_id": None,
            "ocr_amount": None,
            "amount_match": False,
        }

    # ย่อภาพเหลือความกว้างสูงสุด 800px (เพียงพอและคมชัดสำหรับสลิปทุกธนาคาร)
    small_img = _resize_max_width(img, max_width=800)

    # --- 1. อ่าน Mini-QR Code ---
    qr_data = _scan_qr_opencv(small_img, img)
    valid_qr = qr_data is not None
    ref_id = qr_data[:45] if valid_qr else None

    # ถ้าไม่พบ QR Code ให้หยุดทันที ไม่ต้องเสียเวลารัน OCR
    if not valid_qr:
        return {
            "valid_qr": False,
            "ref_id": None,
            "ocr_amount": None,
            "amount_match": False,
        }

    # --- 2. อ่านยอดเงินด้วย RapidOCR จากภาพขนาดย่อ (เร็วขึ้นหลายเท่า) ---
    ocr_result, _ = ocr_engine(small_img)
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