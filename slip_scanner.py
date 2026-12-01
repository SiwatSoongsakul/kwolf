import cv2
import numpy as np
from pyzbar.pyzbar import decode

def extract_slip(img_bytes):
    arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)

    if img is None: return {
        "valid": False,
        "ref_id": None,
        "raw_qr": None
    }

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    decoded = decode(gray)

    if not decoded: 
        _, threshold = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        decoded = decode(threshold)

    for obj in decoded:
        qr_data = obj.data.decode("utf-8")
        if qr_data.startswith("00") and len(qr_data) > 30:
            return {
                "valid": True,
                "ref_id": qr_data[:45],
                "raw_qr": qr_data
            }

    return {
        "valid": False,
        "ref_id": None,
        "raw_qr": None
    }