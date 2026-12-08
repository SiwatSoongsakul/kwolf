# ติดตั้งไลบรารีสำหรับสร้างรูป (ถ้าย้งไม่มี): pip install pillow qrcode
import qrcode
from PIL import Image, ImageDraw


def create_mock_slip(
    filename: str,
    amount: float,
    ref_no: str,
    valid_qr: bool = True,
):
    width, height = 650, 920
    img = Image.new("RGB", (width, height), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)

    # กรอบและส่วนหัวระบุชัดเจนว่าเป็นสลิปจำลองสำหรับทดสอบระบบ
    draw.rectangle([20, 20, width - 20, height - 20], outline=(180, 180, 180), width=3)
    draw.rectangle([20, 20, width - 20, 140], fill=(30, 28, 26))

    draw.text((45, 50), "MOCK SANDBOX BANK", fill=(255, 255, 255))
    draw.text((45, 85), "TEST SLIP ONLY - INVALID IN REAL WORLD", fill=(212, 163, 115))

    # รายละเอียดการโอน (จัดวางให้ RapidOCR อ่านตัวเลข .00 ได้ชัดเจน)
    rows = [
        ("Status", "Transfer Completed (Sandbox)"),
        ("Date", "08 Dec 2026 08:30"),
        ("From", "Test User (XXX-X-XX999-9)"),
        ("To", "KWOLF KMITL (020-3-76114-359)"),
        ("Amount", f"{amount:,.2f} THB"),
        ("Ref ID", ref_no),
    ]

    y = 180
    for label, value in rows:
        draw.text((50, y), f"{label}:", fill=(110, 110, 110))
        draw.text((220, y), value, fill=(15, 15, 15))
        y += 55

    draw.line([(45, y + 10), (width - 45, y + 10)], fill=(210, 210, 210), width=2)

    # สร้าง QR Code ที่ตรงตามเงื่อนไข slip_scanner.py (ขึ้นต้นด้วย "00" และยาว > 30 ตัวอักษร)
    if valid_qr:
        qr_payload = f"0041000600000101030040216{ref_no}5102TH9104TEST"
        qr = qrcode.QRCode(
            version=2,
            error_correction=qrcode.constants.ERROR_CORRECT_M,
            box_size=8,
            border=3,
        )
        qr.add_data(qr_payload)
        qr.make(fit=True)
        qr_img = qr.make_image(fill_color="black", back_color="white").convert("RGB")
        qr_img = qr_img.resize((260, 260))

        img.paste(qr_img, ((width - 260) // 2, y + 40))
        draw.text((210, y + 315), f"Ref: {ref_no}", fill=(100, 100, 100))
    else:
        # กรณีทดสอบสลิปไม่มี QR Code
        draw.rectangle([195, y + 40, 455, y + 300], outline=(200, 70, 70), width=2)
        draw.text((245, y + 160), "NO QR CODE IN SLIP", fill=(200, 70, 70))

    img.save(filename)
    print(f"สร้างไฟล์สำเร็จ: {filename}")


if __name__ == "__main__":
    # 1. สลิปผ่านฉลุยสำหรับเคสสั่งเสื้อ 1 ตัว นัดรับ (359.00 บาท)
    create_mock_slip("slip_tc01_359.png", amount=359.00, ref_no="TEST202612080001")

    # 2. สลิปผ่านฉลุยสำหรับเคสสั่งหลายตัว + ไซส์พิเศษ 3XL + จัดส่ง (788.00 บาท)
    create_mock_slip("slip_tc02_788.png", amount=788.00, ref_no="TEST202612080002")

    # 3. สลิปยอดเงินไม่ตรง (โอนมาแค่ 100.00 บาท)
    create_mock_slip("slip_tc03_wrong_100.png", amount=100.00, ref_no="TEST202612080003")

    # 4. สลิปไม่มี QR Code
    create_mock_slip("slip_tc04_no_qr.png", amount=359.00, ref_no="TEST202612080004", valid_qr=False)