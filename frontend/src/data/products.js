export const SHIRT_PRICE = 359;
export const SHIPPING_FEE = 50;

export const SHIRT_STYLES = [
{
    id: "black",
    name: "KWolf Jersey — สีดำ (Obsidian Black)",
    shortName: "สีดำ (Black)",
    colorHex: "#18181b",
    price: SHIRT_PRICE,
    images: [
    "https://placehold.co/600x600/18181b/ffffff?text=KWOLF+BLACK+(Front)",
    "https://placehold.co/600x600/27272a/ffffff?text=KWOLF+BLACK+(Back)",
    ],
},
{
    id: "white",
    name: "KWolf Jersey — สีขาว (Arctic White)",
    shortName: "สีขาว (White)",
    colorHex: "#f8fafc",
    price: SHIRT_PRICE,
    images: [
    "https://placehold.co/600x600/f8fafc/0f172a?text=KWOLF+WHITE+(Front)",
    "https://placehold.co/600x600/e2e8f0/0f172a?text=KWOLF+WHITE+(Back)",
    ],
},
{
    id: "blue",
    name: "KWolf Jersey — สีน้ำเงิน (KMITL Blue)",
    shortName: "สีน้ำเงิน (Blue)",
    colorHex: "#1d4ed8",
    price: SHIRT_PRICE,
    images: [
    "https://placehold.co/600x600/1d4ed8/ffffff?text=KWOLF+BLUE+(Front)",
    "https://placehold.co/600x600/1e40af/ffffff?text=KWOLF+BLUE+(Back)",
    ],
},
];

// ตารางไซส์ผู้ใหญ่ (แพทเทิร์นปกติ) + ค่าบวกเพิ่มไซส์พิเศษ
export const SHIRT_SIZES = [
{ label: "XS", chest: '34"', length: '24"', extraPrice: 0 },
{ label: "S", chest: '36"', length: '25"', extraPrice: 0 },
{ label: "M", chest: '38"', length: '26"', extraPrice: 0 },
{ label: "L", chest: '40"', length: '27"', extraPrice: 0 },
{ label: "XL", chest: '42"', length: '28"', extraPrice: 0 },
{ label: "2XL", chest: '44"', length: '29"', extraPrice: 0 },
{ label: "3XL", chest: '46"', length: '29.5"', extraPrice: 20 },
{ label: "4XL", chest: '48"', length: '30"', extraPrice: 20 },
{ label: "5XL", chest: '50"', length: '30.5"', extraPrice: 20 },
{ label: "6XL", chest: '52"', length: '31"', extraPrice: 50 },
{ label: "7XL", chest: '54"', length: '32.5"', extraPrice: 50 },
{ label: "8XL", chest: '56"', length: '33"', extraPrice: 50 },
{ label: "9XL", chest: '58"', length: '33.5"', extraPrice: 50 },
{ label: "10XL", chest: '60"', length: '34"', extraPrice: 50 },
];

export const SIZE_CHART_NOTE = "***ขนาดอาจมีการคลาดเคลื่อน 1-3 เซนติเมตร***";

// ตั้งค่าการสกรีนชื่อและเบอร์หลังเสื้อ
export const CUSTOMIZATION_CONFIG = {
enabled: true,
extraFee: 0,
required: false,
recommendedNameMaxLength: 10,
numberMaxLength: 3,
namePlaceholder: "เช่น KWOLF หรือชื่อเล่น (แนะนำ 8-10 ตัวอักษร เพื่อไม่ให้โดนบีบ)",
numberPlaceholder: "เช่น 99 หรือ 123 (สูงสุด 3 หลัก)",
helperText:
    "ชื่อสกรีนแนะนำ 8–10 ตัวอักษร (หากยาวกว่านี้ตัวอักษรอาจถูกบีบ) และตัวเลขสูงสุด 3 หลัก (เว้นว่างได้หากไม่ต้องการสกรีน)",
fontDisclaimer:
    "คำเตือน: หากใส่อักษรพิเศษหรือสัญลักษณ์ที่ฟอนต์หลักไม่รองรับ ทางร้านจะปรับเป็นฟอนต์ปกติให้อัตโนมัติ และหากฟอนต์ปกติยังไม่รองรับอักขระดังกล่าว ทางรูมขอสงวนสิทธิ์ไม่รับผิดชอบในทุกกรณี",
};
// ข้อมูลบัญชีรับเงิน (กรอกข้อมูลจริงของคุณตรงนี้ได้เลย)
export const PAYMENT_INFO = {
promptpayId: "0812345678", // <--- ใส่เบอร์พร้อมเพย์ 10 หลัก หรือเลขบัตร ปชช. 13 หลัก
bankName: "ธนาคารกสิกรไทย (KBank)", // <--- ชื่อธนาคาร
accountNumber: "xxx-x-xxxxx-x", // <--- เลขที่บัญชี
accountName: "ชื่อบัญชี ชมรม KWOLF KMITL", // <--- ชื่อบัญชีผู้รับโอน
};

export const CLUB_INFO = {
name: "ROOM K",
igHandle: "@kwolf_gangster",
igUrl: "https://www.instagram.com/kwolf_gangster/",
pickupLocation: "อาคารเรียน 12 ชั้น (ตึกโหล) คณะวิศวกรรมศาสตร์ สจล. (KMITL)",
};

export const FAQ_ITEMS = [
{
    q: "สามารถแก้ไขสี ไซส์ หรือชื่อ-เบอร์สกรีนหลังจากโอนเงินและส่งฟอร์มแล้วได้หรือไม่?",
    a: "หากคำสั่งซื้อได้รับการยืนยันสลิปแล้ว จะไม่สามารถแก้ไขรายการผ่านหน้าเว็บได้ด้วยตนเอง กรุณาส่งข้อความแจ้งเลข Order ID และรายละเอียดที่ต้องการแก้ไขผ่านแบบฟอร์มติดต่อด้านล่าง หรือทัก DM มาที่ IG @kwolf_gangster ก่อนปิดรอบพรีออเดอร์",
},
{
    q: "หากอัปโหลดสลิปแล้วระบบแจ้งว่า 'ยอดเงินไม่ตรง' หรือ 'ไม่พบ QR Code' ต้องทำอย่างไร?",
    a: "กรุณาตรวจสอบว่ายอดโอนรวมค่าบวกเพิ่มไซส์พิเศษ (3XL-5XL +20 บาท, 6XL-10XL +50 บาท) และค่าจัดส่ง (กรณีเลือกจัดส่ง +50 บาท) ตรงกับยอดสุทธิที่แสดงบนหน้าจอ และอัปโหลดรูปสลิปต้นฉบับที่ไม่ครอปตัด QR Code ด้านล่างออก",
},
{
    q: "นัดรับที่ KMITL กับจัดส่งพัสดุ ต่างกันอย่างไร?",
    a: "นัดรับที่ KMITL ไม่มีค่าใช้จ่ายเพิ่มเติม (ฟรี) โดยชมรมจะประกาศวัน-เวลาและจุดนัดรับผ่านทาง IG @kwolf_gangster ส่วนการจัดส่งพัสดุมีค่าบริการเหมาจ่าย 50 บาททุกระยะทาง",
},
{
    q: "ทำใบเสร็จ E-Receipt หาย จะเช็กสถานะออเดอร์ได้อย่างไร?",
    a: "สามารถไปที่หน้า 'ติดตามสถานะ (Track)' แล้วเลือกค้นหาด้วยโหมดสำรอง โดยกรอกรหัสนักศึกษา 8 หลัก คู่กับเลขท้ายเบอร์โทรศัพท์ 4 ตัวที่ลงทะเบียนไว้",
},
];