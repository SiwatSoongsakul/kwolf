import gspread
from google.oauth2.service_account import Credentials
import cloudinary
import cloudinary.uploader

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

def run_smoke_test():
    slip_url = ""

    print("Test #1: Upload Slips")
    try:
        upload_result = cloudinary.uploader.upload(
            "test_slip.jpg", folder="club_shirt_slips"
        )
        slip_url = upload_result["secure_url"]
        print("[o] Upload Complete")
        print(f"URL: {slip_url}")
    except FileNotFoundError:
        print("[x] Upload Failed : File Not Found")
        return
    except Exception as e:
        print(f"[x] Upload Failed : {e}")
        return

    print("\nTest #2: Place Order to Sheets")
    try:
        creds = Credentials.from_service_account_file(
            CREDENTIALS_FILE, scopes=SCOPES
        )
        gc = gspread.authorize(creds)
        sheet = gc.open_by_key(SHEET_ID).worksheet("Order")

        test_row = [
            "ORD-TEST",
            "tok123",
            "2026-12-01 16:40:00",
            "67019999",
            "ทดสอบ ระบบ",
            "0899999999",
            '[{"size":"L","qty":1}]',
            250,
            slip_url,
            "REF999",
            250,
            "VERIFIED",
            "UNCLAIMED",
        ]
        sheet.append_row(test_row)
        print("[o] Place Complete")
    except Exception as e:
        print(f"[x] Place Failed : {e}")


if __name__ == "__main__":
    run_smoke_test()