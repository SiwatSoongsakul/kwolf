import { useState, useEffect } from "react";
import generatePayload from "promptpay-qr";
import QRCode from "qrcode";
import {
ShoppingBag,
Plus,
Trash2,
AlertCircle,
CheckCircle2,
QrCode,
Upload,
Download,
Copy,
Check,
MapPin,
Truck,
Loader2,
Receipt,
Search,
} from "lucide-react";
import {
SHIRT_PRICE,
SHIPPING_FEE,
SHIRT_STYLES,
SHIRT_SIZES,
CUSTOMIZATION_CONFIG,
PAYMENT_INFO,
CLUB_INFO,
} from "../data/products";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function OrderPage({ onNavigate }) {
// 1. สถานะตัวเลือกเสื้อปัจจุบัน
const [selectedStyleId, setSelectedStyleId] = useState(SHIRT_STYLES[0].id);
const [selectedSize, setSelectedSize] = useState("M");
const [customName, setCustomName] = useState("");
const [customNumber, setCustomNumber] = useState("");
const [quantity, setQuantity] = useState(1);
const [itemError, setItemError] = useState("");

// 2. ตะกร้าสินค้า
const [cart, setCart] = useState([]);

// 3. ข้อมูลผู้สั่งซื้อ
const [studentId, setStudentId] = useState("");
const [fullName, setFullName] = useState("");
const [phone, setPhone] = useState("");
const [email, setEmail] = useState("");
const [deliveryMethod, setDeliveryMethod] = useState("pickup"); // "pickup" | "shipping"
const [shippingAddress, setShippingAddress] = useState("");

// 4. การชำระเงิน & สลิป
const [qrDataUrl, setQrDataUrl] = useState("");
const [slipFile, setSlipFile] = useState(null);
const [slipPreview, setSlipPreview] = useState("");
const [copiedAccount, setCopiedAccount] = useState(false);

// 5. สถานะการส่งฟอร์ม & ใบเสร็จ
const [submitting, setSubmitting] = useState(false);
const [submitError, setSubmitError] = useState("");
const [receiptData, setReceiptData] = useState(null);
const [copiedOrderId, setCopiedOrderId] = useState(false);

// คำนวณราคาต่อชิ้น & ยอดรวม
const currentStyle =
    SHIRT_STYLES.find((s) => s.id === selectedStyleId) || SHIRT_STYLES[0];
const currentSizeObj =
    SHIRT_SIZES.find((s) => s.label === selectedSize) || SHIRT_SIZES[0];
const currentUnitPrice = SHIRT_PRICE + currentSizeObj.extraPrice;

const subtotalPrice = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
);
const shippingCost =
    cart.length > 0 && deliveryMethod === "shipping" ? SHIPPING_FEE : 0;
const totalPrice = subtotalPrice + shippingCost;

// สร้าง Dynamic PromptPay QR อัตโนมัติเมื่อยอดรวมเปลี่ยน
useEffect(() => {
    let active = true;
    async function buildQr() {
    if (totalPrice <= 0 || !PAYMENT_INFO.promptpayId) {
        setQrDataUrl("");
        return;
    }
    try {
        const payload = generatePayload(PAYMENT_INFO.promptpayId, {
        amount: totalPrice,
        });
        const url = await QRCode.toDataURL(payload, {
        width: 320,
        margin: 2,
        color: {
            dark: "#1E1C1A",
            light: "#FFFFFF",
        },
        });
        if (active) setQrDataUrl(url);
    } catch (err) {
        console.error("QR generation failed:", err);
        if (active) setQrDataUrl("");
    }
    }
    buildQr();
    return () => {
    active = false;
    };
}, [totalPrice]);

// เพิ่มสินค้าลงตะกร้า
const handleAddToCart = (e) => {
    e.preventDefault();
    setItemError("");

    const trimmedNumber = customNumber.trim();
    if (trimmedNumber !== "" && !/^\d{1,3}$/.test(trimmedNumber)) {
    setItemError("หมายเลขเสื้อต้องเป็นตัวเลข 1–3 หลักเท่านั้น (หรือเว้นว่าง)");
    return;
    }

    if (quantity < 1 || quantity > 50) {
    setItemError("กรุณาระบุจำนวนเสื้อระหว่าง 1–50 ตัว");
    return;
    }

    const cleanName = customName.trim() || "-";
    const cleanNumber = trimmedNumber || "-";

    const existingIndex = cart.findIndex(
    (item) =>
        item.styleId === currentStyle.id &&
        item.size === selectedSize &&
        item.name === cleanName &&
        item.number === cleanNumber
    );

    if (existingIndex > -1) {
    const updated = [...cart];
    updated[existingIndex].qty += quantity;
    setCart(updated);
    } else {
    setCart([
        ...cart,
        {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        styleId: currentStyle.id,
        style: currentStyle.name,
        shortStyle: currentStyle.shortName,
        colorHex: currentStyle.colorHex,
        size: selectedSize,
        name: cleanName,
        number: cleanNumber,
        qty: quantity,
        unitPrice: currentUnitPrice,
        },
    ]);
    }

    setCustomName("");
    setCustomNumber("");
    setQuantity(1);
};

const handleRemoveCartItem = (id) => {
    setCart(cart.filter((item) => item.id !== id));
};

const handleUpdateCartQty = (id, delta) => {
    setCart(
    cart
        .map((item) =>
        item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
};

// จัดการอัปโหลดรูปสลิป
const handleSlipChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlipFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setSlipPreview(reader.result);
    reader.readAsDataURL(file);
};

const handleCopyAccount = () => {
    navigator.clipboard.writeText(PAYMENT_INFO.accountNumber);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
};

// ส่งคำสั่งซื้อไปยัง Backend (/api/orders)
const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (cart.length === 0) {
    setSubmitError("กรุณาเพิ่มรายการเสื้อลงในตะกร้าอย่างน้อย 1 ตัว");
    return;
    }

    const cleanStudentId = studentId.trim();
    const cleanPhone = phone.replace(/[\s-]/g, "").trim();
    const cleanEmail = email.trim();

    if (!/^\d{8}$/.test(cleanStudentId)) {
    setSubmitError("รหัสนักศึกษาต้องเป็นตัวเลข 8 หลัก (เช่น 67010123)");
    return;
    }
    if (!/^0[689]\d{8}$/.test(cleanPhone)) {
    setSubmitError("เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09)");
    return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    setSubmitError("รูปแบบอีเมลไม่ถูกต้อง");
    return;
    }
    if (deliveryMethod === "shipping" && shippingAddress.trim().length < 10) {
    setSubmitError("กรุณากรอกที่อยู่สำหรับจัดส่งพัสดุให้ครบถ้วน (อย่างน้อย 10 ตัวอักษร)");
    return;
    }
    if (!slipFile) {
    setSubmitError("กรุณาอัปโหลดรูปสลิปการโอนเงิน");
    return;
    }

    const itemsPayload = cart.map((item) => ({
    style: item.style,
    size: item.size,
    name: item.name,
    number: item.number,
    qty: item.qty,
    }));

    const formData = new FormData();
    formData.append("student_id", cleanStudentId);
    formData.append("full_name", fullName.trim());
    formData.append("phone", cleanPhone);
    formData.append("email", cleanEmail);
    formData.append("delivery_method", deliveryMethod);
    formData.append(
    "shipping_address",
    deliveryMethod === "shipping" ? shippingAddress.trim() : "-"
    );
    formData.append("items_json", JSON.stringify(itemsPayload));
    formData.append("total_price", String(totalPrice));
    formData.append("slip_file", slipFile);

    setSubmitting(true);
    try {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        body: formData,
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "เกิดข้อผิดพลาดในการบันทึกคำสั่งซื้อ");
    }

    setReceiptData(data);
    window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
    setSubmitError(err.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
    setSubmitting(false);
    }
};

// =========================================================
// หน้าแสดงใบเสร็จ E-Receipt เมื่อสั่งซื้อสำเร็จ
// =========================================================
if (receiptData) {
    return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
        <div className="border border-brand-sand bg-white p-6 shadow-sm sm:p-10">
        <div className="flex flex-col items-center border-b border-brand-sand pb-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="mt-4 text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
            PAYMENT VERIFIED • E-RECEIPT
            </p>
            <h1 className="mt-2 text-2xl font-bold text-brand-dark sm:text-3xl">
            ยืนยันคำสั่งซื้อสำเร็จ
            </h1>
            <p className="mt-1 text-sm text-brand-dark/75">
            ระบบตรวจสอบสลิปและบันทึกออเดอร์ของคุณเรียบร้อยแล้ว กรุณาบันทึกหน้าจอนี้ไว้เป็นหลักฐาน
            </p>
        </div>

        <div className="my-6 grid grid-cols-1 gap-4 bg-brand-cream p-5 sm:grid-cols-2">
            <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-brand-dark/65 uppercase">
                ORDER ID
            </span>
            <div className="mt-1 flex items-center gap-2">
                <span className="font-serif text-2xl font-bold text-brand-accent">
                {receiptData.order_id}
                </span>
                <button
                onClick={() => {
                    navigator.clipboard.writeText(receiptData.order_id);
                    setCopiedOrderId(true);
                    setTimeout(() => setCopiedOrderId(false), 2000);
                }}
                className="rounded border border-brand-sand bg-white p-1.5 text-brand-dark hover:bg-brand-sand/40 cursor-pointer"
                title="คัดลอก Order ID"
                >
                {copiedOrderId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                    <Copy className="h-3.5 w-3.5" />
                )}
                </button>
            </div>
            </div>

            <div>
            <span className="text-[11px] font-semibold tracking-[0.2em] text-brand-dark/65 uppercase">
                TRACK CODE
            </span>
            <p className="mt-1 font-mono text-xl font-bold tracking-wider text-brand-dark">
                {receiptData.track_id}
            </p>
            </div>
        </div>

        <div className="space-y-2 border-b border-brand-sand pb-6 text-sm">
            <div className="flex justify-between">
            <span className="text-brand-dark/70">วันที่ทำรายการ:</span>
            <span className="font-medium">{receiptData.timestamp}</span>
            </div>
            <div className="flex justify-between">
            <span className="text-brand-dark/70">ชื่อ-นามสกุล:</span>
            <span className="font-medium">{receiptData.full_name}</span>
            </div>
            <div className="flex justify-between">
            <span className="text-brand-dark/70">รหัสนักศึกษา:</span>
            <span className="font-medium">{receiptData.student_id}</span>
            </div>
            <div className="flex justify-between">
            <span className="text-brand-dark/70">อีเมล:</span>
            <span className="font-medium">{receiptData.email}</span>
            </div>
            <div className="flex justify-between">
            <span className="text-brand-dark/70">การรับสินค้า:</span>
            <span className="font-medium">
                {receiptData.delivery_method === "shipping"
                ? "จัดส่งพัสดุ"
                : `นัดรับที่ ${CLUB_INFO.pickupLocation}`}
            </span>
            </div>
            {receiptData.delivery_method === "shipping" && (
            <div className="pt-1 text-right text-xs text-brand-dark/80">
                ที่อยู่: {receiptData.shipping_address}
            </div>
            )}
        </div>

        <div className="py-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-brand-dark/70 uppercase">
            รายการสินค้าที่สั่งซื้อ
            </p>
            <div className="divide-y divide-brand-sand/70 border-y border-brand-sand">
            {receiptData.items?.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-3 text-sm">
                <div>
                    <p className="font-semibold text-brand-dark">
                    {item.style} (ไซส์ {item.size})
                    </p>
                    <p className="text-xs text-brand-dark/75">
                    ชื่อสกรีน: <span className="font-medium">{item.name}</span> • เบอร์:{" "}
                    <span className="font-medium">{item.number}</span>
                    </p>
                </div>
                <span className="font-semibold text-brand-dark">× {item.qty}</span>
                </div>
            ))}
            </div>

            <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-brand-dark">ยอดชำระสุทธิ</span>
            <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{Number(receiptData.total_price).toLocaleString()}
            </span>
            </div>
        </div>

        <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
            onClick={() => onNavigate("track")}
            className="flex flex-1 items-center justify-center gap-2 bg-brand-dark py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
            >
            <Search className="h-4 w-4" />
            ไปหน้าติดตามสถานะ
            </button>
            <button
            onClick={() => {
                setReceiptData(null);
                setCart([]);
                setSlipFile(null);
                setSlipPreview("");
            }}
            className="flex flex-1 items-center justify-center gap-2 border border-brand-dark py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-cream cursor-pointer"
            >
            <Receipt className="h-4 w-4" />
            สั่งซื้อรายการใหม่
            </button>
        </div>
        </div>
    </div>
    );
}

// =========================================================
// หน้าฟอร์มสั่งซื้อหลัก (2 คอลัมน์: ซ้ายเลือกสินค้า / ขวาตะกร้า+ชำระเงิน)
// =========================================================
return (
    <div className="space-y-8 pb-12">
    <div className="border-b border-brand-sand pb-6">
        <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
        PRE-ORDER CHECKOUT • KWOLF KMITL
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
        สั่งพรีออเดอร์เสื้อชมรม
        </h1>
        <p className="mt-1 text-sm font-light text-brand-dark/80">
        เลือกสี ไซส์ และระบุข้อความสกรีนด้านหลัง จากนั้นตรวจสอบยอดโอนผ่าน QR พร้อมเพย์และอัปโหลดสลิปเพื่อยืนยันออเดอร์
        </p>
    </div>

    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* คอลัมน์ซ้าย (7 ส่วน): ตัวเลือกเสื้อ + ตะกร้าสินค้า */}
        <div className="space-y-8 lg:col-span-7">
        <form
            onSubmit={handleAddToCart}
            className="border border-brand-sand bg-white p-6 shadow-xs sm:p-8"
        >
            <div className="flex items-center justify-between border-b border-brand-sand pb-4">
            <div>
                <span className="text-[11px] font-semibold tracking-[0.2em] text-brand-accent uppercase">
                STEP 01 • CUSTOMIZE JERSEY
                </span>
                <h2 className="mt-1 text-xl font-bold text-brand-dark">
                เลือกแบบเสื้อและการสกรีน
                </h2>
            </div>
            <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{currentUnitPrice}
            </span>
            </div>

            <div className="mt-6 space-y-6">
            {/* 1. เลือกสีเสื้อ */}
            <div>
                <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                1. เลือกสีเสื้อ (Colorway)
                </label>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {SHIRT_STYLES.map((style) => {
                    const active = style.id === selectedStyleId;
                    return (
                    <button
                        type="button"
                        key={style.id}
                        onClick={() => setSelectedStyleId(style.id)}
                        className={`flex items-center gap-3 border p-3 text-left transition-all cursor-pointer ${
                        active
                            ? "border-brand-accent bg-brand-cream ring-1 ring-brand-accent"
                            : "border-brand-sand bg-white hover:border-brand-dark/40"
                        }`}
                    >
                        <span
                        className="h-6 w-6 shrink-0 rounded-full border border-brand-dark/25"
                        style={{ backgroundColor: style.colorHex }}
                        />
                        <span className="text-xs font-semibold text-brand-dark">
                        {style.shortName}
                        </span>
                    </button>
                    );
                })}
                </div>
            </div>

            {/* 2. เลือกไซส์เสื้อ */}
            <div>
                <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    2. เลือกไซส์ (Size)
                </label>
                <span className="text-xs text-brand-dark/70">
                    รอบอก {currentSizeObj.chest} • ยาว {currentSizeObj.length}
                </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {SHIRT_SIZES.map((s) => {
                    const active = s.label === selectedSize;
                    return (
                    <button
                        type="button"
                        key={s.label}
                        onClick={() => setSelectedSize(s.label)}
                        className={`flex flex-col items-center justify-center border py-2.5 text-xs transition-all cursor-pointer ${
                        active
                            ? "border-brand-dark bg-brand-dark text-brand-cream font-bold"
                            : "border-brand-sand bg-white text-brand-dark hover:border-brand-dark"
                        }`}
                    >
                        <span>{s.label}</span>
                        {s.extraPrice > 0 && (
                        <span
                            className={`text-[10px] ${
                            active ? "text-brand-sand" : "text-brand-accent"
                            }`}
                        >
                            +฿{s.extraPrice}
                        </span>
                        )}
                    </button>
                    );
                })}
                </div>
            </div>

            {/* 3. ชื่อและเบอร์สกรีนด้านหลัง */}
            <div className="space-y-4 border-t border-brand-sand/70 pt-5">
                <div>
                <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    3. ชื่อสกรีนด้านหลัง (เว้นว่างได้)
                </label>
                <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={CUSTOMIZATION_CONFIG.namePlaceholder}
                    className="mt-2 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                />
                {customName.trim().length >
                    CUSTOMIZATION_CONFIG.recommendedNameMaxLength && (
                    <p className="mt-1 text-xs text-amber-700">
                    * ชื่อยาวเกิน {CUSTOMIZATION_CONFIG.recommendedNameMaxLength} ตัวอักษร ตัวอักษรบนเสื้อจริงอาจถูกบีบให้แคบลง
                    </p>
                )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    4. หมายเลขด้านหลัง (สูงสุด 3 หลัก)
                    </label>
                    <input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={customNumber}
                    onChange={(e) => setCustomNumber(e.target.value)}
                    placeholder={CUSTOMIZATION_CONFIG.numberPlaceholder}
                    className="mt-2 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    5. จำนวน (ตัว)
                    </label>
                    <div className="mt-2 flex items-center border border-brand-sand bg-white">
                    <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="px-4 py-2.5 text-sm font-bold text-brand-dark hover:bg-brand-cream cursor-pointer"
                    >
                        −
                    </button>
                    <span className="flex-1 text-center text-sm font-semibold">
                        {quantity}
                    </span>
                    <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="px-4 py-2.5 text-sm font-bold text-brand-dark hover:bg-brand-cream cursor-pointer"
                    >
                        +
                    </button>
                    </div>
                </div>
                </div>

                {CUSTOMIZATION_CONFIG.fontDisclaimer && (
                <div className="flex items-start gap-2.5 border-l-2 border-brand-accent bg-brand-cream p-3.5 text-xs leading-relaxed text-brand-dark/90">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                    <p>{CUSTOMIZATION_CONFIG.fontDisclaimer}</p>
                </div>
                )}
            </div>

            {itemError && (
                <p className="text-xs font-medium text-red-600">{itemError}</p>
            )}

            <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 bg-brand-dark py-3.5 text-xs font-semibold tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
            >
                <Plus className="h-4 w-4" />
                เพิ่มลงตะกร้า (฿{(currentUnitPrice * quantity).toLocaleString()})
            </button>
            </div>
        </form>

        {/* รายการในตะกร้าสินค้า */}
        <div className="border border-brand-sand bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between border-b border-brand-sand pb-4">
            <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-brand-accent" />
                <h2 className="text-lg font-bold text-brand-dark">
                รายการในตะกร้า ({cart.reduce((s, i) => s + i.qty, 0)} ตัว)
                </h2>
            </div>
            {cart.length > 0 && (
                <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-brand-dark/60 hover:text-red-600 cursor-pointer"
                >
                ล้างตะกร้า
                </button>
            )}
            </div>

            {cart.length === 0 ? (
            <div className="py-10 text-center text-sm text-brand-dark/60">
                ยังไม่มีสินค้าในตะกร้า กรุณาเลือกสีและไซส์เสื้อด้านบนแล้วกด &ldquo;เพิ่มลงตะกร้า&rdquo;
            </div>
            ) : (
            <div className="divide-y divide-brand-sand/70">
                {cart.map((item) => (
                <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
                >
                    <div className="flex items-start gap-3">
                    <span
                        className="mt-1 h-4 w-4 shrink-0 rounded-full border border-brand-dark/30"
                        style={{ backgroundColor: item.colorHex }}
                    />
                    <div>
                        <p className="text-sm font-bold text-brand-dark">
                        {item.style} — ไซส์ {item.size}
                        </p>
                        <p className="mt-0.5 text-xs text-brand-dark/75">
                        ชื่อสกรีน:{" "}
                        <span className="font-medium text-brand-dark">
                            {item.name}
                        </span>{" "}
                        • เบอร์:{" "}
                        <span className="font-medium text-brand-dark">
                            {item.number}
                        </span>
                        </p>
                        <p className="mt-0.5 text-xs text-brand-accent font-medium">
                        ฿{item.unitPrice} / ตัว
                        </p>
                    </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center border border-brand-sand">
                        <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.id, -1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-brand-cream cursor-pointer"
                        >
                        −
                        </button>
                        <span className="px-3 text-xs font-semibold">
                        {item.qty}
                        </span>
                        <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.id, 1)}
                        className="px-2.5 py-1 text-xs font-bold hover:bg-brand-cream cursor-pointer"
                        >
                        +
                        </button>
                    </div>

                    <span className="w-20 text-right text-sm font-bold text-brand-dark">
                        ฿{(item.unitPrice * item.qty).toLocaleString()}
                    </span>

                    <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.id)}
                        className="text-brand-dark/40 hover:text-red-600 cursor-pointer"
                        title="ลบรายการ"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                    </div>
                </div>
                ))}
            </div>
            )}
        </div>
        </div>

        {/* คอลัมน์ขวา (5 ส่วน): ข้อมูลผู้สั่ง + ชำระเงิน & อัปโหลดสลิป */}
        <form
        onSubmit={handleSubmitOrder}
        className="space-y-6 border border-brand-sand bg-white p-6 shadow-xs sm:p-8 lg:col-span-5"
        >
        <div className="border-b border-brand-sand pb-4">
            <span className="text-[11px] font-semibold tracking-[0.2em] text-brand-accent uppercase">
            STEP 02 • BUYER & PAYMENT
            </span>
            <h2 className="mt-1 text-xl font-bold text-brand-dark">
            ข้อมูลผู้สั่งซื้อ & ชำระเงิน
            </h2>
        </div>

        <div className="space-y-4">
            <div>
            <label className="block text-xs font-semibold text-brand-dark">
                รหัสนักศึกษา (8 หลัก) *
            </label>
            <input
                type="text"
                inputMode="numeric"
                maxLength={8}
                required
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="เช่น 67010123"
                className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-accent focus:bg-white focus:outline-none"
            />
            </div>

            <div>
            <label className="block text-xs font-semibold text-brand-dark">
                ชื่อ–นามสกุล *
            </label>
            <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="กรอกชื่อ-นามสกุลจริง"
                className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-accent focus:bg-white focus:outline-none"
            />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
                <label className="block text-xs font-semibold text-brand-dark">
                เบอร์โทรศัพท์ (10 หลัก) *
                </label>
                <input
                type="tel"
                maxLength={10}
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08xxxxxxxx"
                className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-accent focus:bg-white focus:outline-none"
                />
            </div>

            <div>
                <label className="block text-xs font-semibold text-brand-dark">
                อีเมล *
                </label>
                <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@kmitl.ac.th"
                className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm focus:border-brand-accent focus:bg-white focus:outline-none"
                />
            </div>
            </div>

            {/* วิธีการรับสินค้า */}
            <div className="pt-2">
            <label className="block text-xs font-semibold text-brand-dark">
                ช่องทางการรับสินค้า *
            </label>
            <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                type="button"
                onClick={() => setDeliveryMethod("pickup")}
                className={`flex flex-col items-start border p-3 text-left transition-all cursor-pointer ${
                    deliveryMethod === "pickup"
                    ? "border-brand-accent bg-brand-cream ring-1 ring-brand-accent"
                    : "border-brand-sand bg-white"
                }`}
                >
                <span className="flex items-center gap-1.5 text-xs font-bold text-brand-dark">
                    <MapPin className="h-3.5 w-3.5 text-brand-accent" />
                    นัดรับที่ KMITL
                </span>
                <span className="mt-1 text-[11px] text-brand-dark/70">
                    ฟรีไม่มีค่าจัดส่ง
                </span>
                </button>

                <button
                type="button"
                onClick={() => setDeliveryMethod("shipping")}
                className={`flex flex-col items-start border p-3 text-left transition-all cursor-pointer ${
                    deliveryMethod === "shipping"
                    ? "border-brand-accent bg-brand-cream ring-1 ring-brand-accent"
                    : "border-brand-sand bg-white"
                }`}
                >
                <span className="flex items-center gap-1.5 text-xs font-bold text-brand-dark">
                    <Truck className="h-3.5 w-3.5 text-brand-accent" />
                    จัดส่งพัสดุ
                </span>
                <span className="mt-1 text-[11px] text-brand-accent font-medium">
                    +฿{SHIPPING_FEE} เหมาจ่าย
                </span>
                </button>
            </div>

            {deliveryMethod === "pickup" ? (
                <p className="mt-2 text-xs text-brand-dark/75">
                จุดนัดรับ: {CLUB_INFO.pickupLocation}
                </p>
            ) : (
                <div className="mt-3">
                <label className="block text-xs font-semibold text-brand-dark">
                    ที่อยู่จัดส่งพัสดุ (พร้อมรหัสไปรษณีย์) *
                </label>
                <textarea
                    rows={3}
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="บ้านเลขที่, ซอย, ถนน, แขวง/ตำบล, เขต/อำเภอ, จังหวัด, รหัสไปรษณีย์"
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2 text-sm focus:border-brand-accent focus:bg-white focus:outline-none"
                />
                </div>
            )}
            </div>
        </div>

        {/* สรุปยอดเงิน */}
        <div className="space-y-2 border-y border-brand-sand bg-brand-cream/60 p-4 text-sm">
            <div className="flex justify-between text-brand-dark/80">
            <span>ค่าเสื้อรวม ({cart.reduce((s, i) => s + i.qty, 0)} ตัว)</span>
            <span>฿{subtotalPrice.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-brand-dark/80">
            <span>ค่าจัดส่ง</span>
            <span>{shippingCost === 0 ? "ฟรี" : `฿${shippingCost}`}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-brand-sand pt-2">
            <span className="font-bold text-brand-dark">ยอดโอนสุทธิ</span>
            <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{totalPrice.toLocaleString()}
            </span>
            </div>
        </div>

        {/* Dynamic PromptPay QR Code */}
        {totalPrice > 0 && (
            <div className="border border-brand-sand bg-brand-cream/40 p-5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                <QrCode className="h-4 w-4 text-brand-accent" />
                สแกน QR พร้อมเพย์ (ล็อกยอดอัตโนมัติ)
            </div>

            {qrDataUrl && (
                <div className="mt-3 flex flex-col items-center">
                <div className="border border-brand-sand bg-white p-3">
                    <img
                    src={qrDataUrl}
                    alt="PromptPay QR Code"
                    className="h-48 w-48 object-contain"
                    />
                </div>
                <a
                    href={qrDataUrl}
                    download={`KWOLF-QR-${totalPrice}THB.png`}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-accent hover:underline"
                >
                    <Download className="h-3.5 w-3.5" />
                    บันทึกรูป QR Code
                </a>
                </div>
            )}

            <div className="mt-4 border-t border-brand-sand/80 pt-3 text-xs text-brand-dark/85">
                <p className="font-semibold">{PAYMENT_INFO.bankName}</p>
                <div className="mt-1 flex items-center justify-center gap-2">
                <span className="font-mono text-sm font-bold">
                    {PAYMENT_INFO.accountNumber}
                </span>
                <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1 border border-brand-sand bg-white px-2 py-0.5 text-[11px] hover:bg-brand-cream cursor-pointer"
                >
                    {copiedAccount ? (
                    <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        คัดลอกแล้ว
                    </>
                    ) : (
                    <>
                        <Copy className="h-3 w-3" />
                        คัดลอก
                    </>
                    )}
                </button>
                </div>
                <p className="mt-1 text-brand-dark/70">
                {PAYMENT_INFO.accountName}
                </p>
            </div>
            </div>
        )}

        {/* อัปโหลดสลิป */}
        <div>
            <label className="block text-xs font-semibold text-brand-dark">
            อัปโหลดสลิปการโอนเงิน (รูปต้นฉบับที่มี QR Code) *
            </label>
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-brand-dark/40 bg-brand-cream/30 p-5 text-center transition-colors hover:border-brand-accent hover:bg-brand-cream/70">
            {slipPreview ? (
                <div className="space-y-2">
                <img
                    src={slipPreview}
                    alt="Slip Preview"
                    className="mx-auto max-h-44 object-contain"
                />
                <p className="text-xs font-medium text-brand-accent">
                    คลิกเพื่อเปลี่ยนรูปสลิป
                </p>
                </div>
            ) : (
                <>
                <Upload className="h-6 w-6 text-brand-accent" />
                <span className="mt-2 text-xs font-medium text-brand-dark">
                    คลิกเพื่อเลือกรูปสลิปจากเครื่อง
                </span>
                <span className="mt-0.5 text-[11px] text-brand-dark/60">
                    รองรับไฟล์ JPG, PNG (ห้ามครอป QR ด้านล่างสลิป)
                </span>
                </>
            )}
            <input
                type="file"
                accept="image/*"
                onChange={handleSlipChange}
                className="hidden"
            />
            </label>
        </div>

        {submitError && (
            <div className="flex items-start gap-2 border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{submitError}</p>
            </div>
        )}

        <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="flex w-full items-center justify-center gap-2 bg-brand-accent py-4 text-xs font-semibold tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
            {submitting ? (
            <>
                <Loader2 className="h-4 w-4 animate-spin" />
                กำลังตรวจสอบสลิปและบันทึกข้อมูล...
            </>
            ) : (
            <span>ยืนยันการสั่งซื้อ (฿{totalPrice.toLocaleString()})</span>
            )}
        </button>
        </form>
    </div>
    </div>
);
}