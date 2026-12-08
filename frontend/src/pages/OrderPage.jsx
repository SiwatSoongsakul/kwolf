import { useState, useEffect, useRef } from "react";
import { toPng } from "html-to-image";
import generatePayload from "promptpay-qr";
import QRCode from "qrcode";
import {
ShoppingBag,
Plus,
Trash2,
Pencil,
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
ArrowRight,
ArrowLeft,
ChevronUp,
X,
Tag,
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

const CHECKOUT_STEPS = [
{ id: 1, label: "เลือกเสื้อ", sub: "01" },
{ id: 2, label: "ข้อมูลผู้สั่ง", sub: "02" },
{ id: 3, label: "ชำระเงิน", sub: "03" },
];

// คำนวณราคาฐานต่อตัวตามจำนวนรวมในตะกร้า (Bulk Order Pricing)
function getBulkBasePrice(totalQty) {
if (totalQty >= 10) return 325;
if (totalQty >= 5) return 335;
if (totalQty >= 3) return 340;
return SHIRT_PRICE; // 359
}

export default function OrderPage({ onNavigate }) {
// สถานะ Step ปัจจุบัน (1 | 2 | 3)
const [step, setStep] = useState(1);
const [submitProgress, setSubmitProgress] = useState(0);
const [submitStageText, setSubmitStageText] = useState("");

// 1. สถานะตัวเลือกเสื้อปัจจุบัน
const [selectedStyleId, setSelectedStyleId] = useState(SHIRT_STYLES[0].id);
const [selectedSize, setSelectedSize] = useState("M");
const [customName, setCustomName] = useState("");
const [customNumber, setCustomNumber] = useState("");
const [quantity, setQuantity] = useState(1);
const [itemError, setItemError] = useState("");

// 2. ตะกร้าสินค้า, โหมดแก้ไขรายการ & Drawer บนมือถือ
const [cart, setCart] = useState([]);
const [editingItemId, setEditingItemId] = useState(null);
const [mobileCartOpen, setMobileCartOpen] = useState(false);

// 3. ข้อมูลผู้สั่งซื้อ
const [studentId, setStudentId] = useState("");
const [fullName, setFullName] = useState("");
const [phone, setPhone] = useState("");
const [email, setEmail] = useState("");
const [deliveryMethod, setDeliveryMethod] = useState("pickup"); // "pickup" | "shipping"
const [shippingAddress, setShippingAddress] = useState("");
const [stepError, setStepError] = useState("");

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

// 6. Ref & State สำหรับดาวน์โหลดใบเสร็จเป็น PNG
const receiptRef = useRef(null);
const [downloadingReceipt, setDownloadingReceipt] = useState(false);

// คำนวณราคาต่อชิ้น (ฟอร์มเลือกเสื้อ) & ยอดรวมในตะกร้าพร้อมโปรโมชั่น
const currentStyle =
    SHIRT_STYLES.find((s) => s.id === selectedStyleId) || SHIRT_STYLES[0];
const currentSizeObj =
    SHIRT_SIZES.find((s) => s.label === selectedSize) || SHIRT_SIZES[0];
const currentUnitPrice = SHIRT_PRICE + currentSizeObj.extraPrice;

const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
const activeBasePrice = getBulkBasePrice(totalQty);
const discountPerShirt = SHIRT_PRICE - activeBasePrice;

// ยอดรวมราคาปกติ (ก่อนหักส่วนลด Bulk)
const regularSubtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.qty,
    0
);

// ยอดรวมหลังหักส่วนลด Bulk (คิดเรตฐานใหม่ + ค่าบวกเพิ่มไซส์พิเศษของแต่ละตัว)
const subtotalPrice = cart.reduce((sum, item) => {
    const extraPrice = item.unitPrice - SHIRT_PRICE;
    const discountedUnitPrice = activeBasePrice + extraPrice;
    return sum + discountedUnitPrice * item.qty;
}, 0);

const totalBulkSavings = regularSubtotal - subtotalPrice;
const shippingCost =
    cart.length > 0 && deliveryMethod === "shipping" ? SHIPPING_FEE : 0;
const totalPrice = subtotalPrice + shippingCost;

// ข้อความแนะนำโปรโมชั่นถัดไป
const getPromoHintText = () => {
    if (totalQty === 0) {
    return "สั่ง 3 ตัวขึ้นไป ลดเหลือ ฿340/ตัว • 5 ตัว ฿335/ตัว • 10 ตัว ฿325/ตัว";
    }
    if (totalQty < 3) {
    return `เพิ่มอีก ${3 - totalQty} ตัว จะได้ราคาพิเศษ ฿340/ตัว (ประหยัด ฿57)`;
    }
    if (totalQty < 5) {
    return `ได้เรต ฿340/ตัวแล้ว! เพิ่มอีก ${5 - totalQty} ตัว ลดเหลือ ฿335/ตัว`;
    }
    if (totalQty < 10) {
    return `ได้เรต ฿335/ตัวแล้ว! เพิ่มอีก ${10 - totalQty} ตัว ลดสูงสุดเหลือ ฿325/ตัว`;
    }
    return "ปลดล็อกราคาพิเศษสูงสุด ฿325/ตัว แล้ว!";
};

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
        width: 340,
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

// รีเซ็ตฟอร์มเลือกเสื้อกลับค่าเริ่มต้น
const resetItemForm = () => {
    setEditingItemId(null);
    setCustomName("");
    setCustomNumber("");
    setQuantity(1);
    setItemError("");
};

// ดึงรายการจากตะกร้ากลับมาแก้ไขในฟอร์ม
const handleStartEditItem = (item) => {
    setItemError("");
    setStepError("");
    setEditingItemId(item.id);
    setSelectedStyleId(item.styleId);
    setSelectedSize(item.size);
    setCustomName(item.name === "-" ? "" : item.name);
    setCustomNumber(item.number === "-" ? "" : item.number);
    setQuantity(item.qty);
    setMobileCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
};

// เพิ่มสินค้าลงตะกร้า หรือบันทึกการแก้ไขรายการเดิม
const handleAddToCart = (e) => {
    e.preventDefault();
    setItemError("");
    setStepError("");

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

    if (editingItemId) {
    const duplicateItem = cart.find(
        (item) =>
        item.id !== editingItemId &&
        item.styleId === currentStyle.id &&
        item.size === selectedSize &&
        item.name === cleanName &&
        item.number === cleanNumber
    );

    if (duplicateItem) {
        setCart(
        cart
            .filter((item) => item.id !== editingItemId)
            .map((item) =>
            item.id === duplicateItem.id
                ? { ...item, qty: item.qty + quantity }
                : item
            )
        );
    } else {
        setCart(
        cart.map((item) =>
            item.id === editingItemId
            ? {
                ...item,
                styleId: currentStyle.id,
                style: currentStyle.name,
                shortStyle: currentStyle.shortName,
                colorHex: currentStyle.colorHex,
                size: selectedSize,
                name: cleanName,
                number: cleanNumber,
                qty: quantity,
                unitPrice: currentUnitPrice,
                }
            : item
        )
        );
    }

    resetItemForm();
    return;
    }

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

    resetItemForm();
};

const handleRemoveCartItem = (id) => {
    if (editingItemId === id) {
    resetItemForm();
    }
    setCart(cart.filter((item) => item.id !== id));
};

const handleUpdateCartQty = (id, delta) => {
    const target = cart.find((item) => item.id === id);
    if (target && target.qty + delta <= 0 && editingItemId === id) {
    resetItemForm();
    }
    setCart(
    cart
        .map((item) =>
        item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
};

// เปลี่ยน Step พร้อม Validation
const goToStep2 = () => {
    setStepError("");
    if (cart.length === 0) {
    setStepError("กรุณาเพิ่มเสื้อลงในตะกร้าอย่างน้อย 1 ตัวก่อนดำเนินการต่อ");
    return;
    }
    if (editingItemId) {
    resetItemForm();
    }
    setMobileCartOpen(false);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
};

const goToStep3 = (e) => {
    e.preventDefault();
    setStepError("");

    const cleanStudentId = studentId.trim();
    if (cleanStudentId !== "-" && !/^\d{8}$/.test(cleanStudentId)) {
    setStepError(
        "รหัสนักศึกษาต้องเป็นตัวเลข 8 หลัก (กรณีบุคคลทั่วไปให้เว้นว่างหรือใส่ -)"
    );
    return;
    }
    const cleanPhone = phone.replace(/[\s-]/g, "").trim();
    const cleanEmail = email.trim();
    if (fullName.trim().length < 2) {
    setStepError("กรุณากรอกชื่อ–นามสกุลให้ครบถ้วน");
    return;
    }
    if (!/^0[689]\d{8}$/.test(cleanPhone)) {
    setStepError(
        "เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องเป็นเบอร์มือถือ 10 หลัก ขึ้นต้นด้วย 06, 08 หรือ 09)"
    );
    return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    setStepError("รูปแบบอีเมลไม่ถูกต้อง");
    return;
    }
    if (deliveryMethod === "shipping" && shippingAddress.trim().length < 10) {
    setStepError(
        "กรุณากรอกที่อยู่สำหรับจัดส่งพัสดุให้ครบถ้วน (อย่างน้อย 10 ตัวอักษร)"
    );
    return;
    }

    setMobileCartOpen(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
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

// ส่งคำสั่งซื้อไปยัง Backend (/api/orders) พร้อม Progress Bar บอกสถานะ
const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setSubmitError("");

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

    const finalStudentId = studentId.trim() || "-";
    const formData = new FormData();
    formData.append("student_id", finalStudentId);
    formData.append("full_name", fullName.trim());
    formData.append("phone", phone.replace(/[\s-]/g, "").trim());
    formData.append("email", email.trim());
    formData.append("delivery_method", deliveryMethod);
    formData.append(
    "shipping_address",
    deliveryMethod === "shipping" ? shippingAddress.trim() : "-"
    );
    formData.append("items_json", JSON.stringify(itemsPayload));
    formData.append("total_price", String(totalPrice));
    formData.append("slip_file", slipFile);

    setSubmitting(true);
    setSubmitProgress(12);
    setSubmitStageText("กำลังอัปโหลดรูปสลิปการโอนเงิน...");

    const progressTimer = setInterval(() => {
    setSubmitProgress((prev) => {
        if (prev < 35) {
        setSubmitStageText("กำลังอัปโหลดรูปสลิปการโอนเงิน...");
        return prev + 6;
        }
        if (prev < 72) {
        setSubmitStageText("กำลังตรวจสอบ QR Code และยอดเงินบนสลิป...");
        return prev + 4;
        }
        if (prev < 94) {
        setSubmitStageText("กำลังบันทึกคำสั่งซื้อและออกใบเสร็จ...");
        return prev + 1.5;
        }
        return prev;
    });
    }, 500);

    try {
    const response = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        body: formData,
    });
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "เกิดข้อผิดพลาดในการบันทึกคำสั่งซื้อ");
    }

    clearInterval(progressTimer);
    setSubmitProgress(100);
    setSubmitStageText("ตรวจสอบสำเร็จ! กำลังเปิดใบเสร็จ...");

    setTimeout(() => {
        setReceiptData(data);
        setSubmitting(false);
        setSubmitProgress(0);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, 350);
    } catch (err) {
    clearInterval(progressTimer);
    setSubmitting(false);
    setSubmitProgress(0);
    setSubmitStageText("");
    setSubmitError(
        err.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง"
    );
    }
};

// ดาวน์โหลดใบเสร็จเป็นไฟล์รูปภาพ PNG
const handleDownloadReceipt = async () => {
    if (!receiptRef.current || !receiptData) return;
    setDownloadingReceipt(true);
    try {
    if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
    }

    const node = receiptRef.current;
    const rect = node.getBoundingClientRect();

    const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#FFFFFF",
        width: rect.width,
        height: rect.height,
        style: {
        margin: "0",
        transform: "none",
        },
    });

    const link = document.createElement("a");
    link.download = `KWOLF-Receipt-${receiptData.order_id}.png`;
    link.href = dataUrl;
    link.click();
    } catch (err) {
    console.error("Failed to download receipt:", err);
    alert("ไม่สามารถบันทึกรูปภาพอัตโนมัติได้ กรุณาแคปหน้าจอแทนครับ");
    } finally {
    setDownloadingReceipt(false);
    }
};

// =========================================================
// หน้าแสดงใบเสร็จ E-Receipt เมื่อสั่งซื้อสำเร็จ
// =========================================================
if (receiptData) {
    return (
    <div className="mx-auto max-w-2xl space-y-4 py-4">
        <div
        ref={receiptRef}
        className="border border-brand-sand bg-white p-6 shadow-sm sm:p-10"
        >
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
            ระบบตรวจสอบสลิปและบันทึกออเดอร์ของคุณเรียบร้อยแล้ว
            กรุณาบันทึกใบเสร็จนี้ไว้เป็นหลักฐาน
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

        <div className="pt-6">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-brand-dark/70 uppercase">
            รายการสินค้าที่สั่งซื้อ
            </p>
            <div className="divide-y divide-brand-sand/70 border-y border-brand-sand">
            {receiptData.items?.map((item, idx) => (
                <div
                key={idx}
                className="flex items-center justify-between py-3 text-sm"
                >
                <div>
                    <p className="font-semibold text-brand-dark">
                    {item.style} (ไซส์ {item.size})
                    </p>
                    <p className="text-xs text-brand-dark/75">
                    ชื่อสกรีน:{" "}
                    <span className="font-medium">{item.name}</span> • เบอร์:{" "}
                    <span className="font-medium">{item.number}</span>
                    </p>
                </div>
                <span className="font-semibold text-brand-dark">
                    × {item.qty}
                </span>
                </div>
            ))}
            </div>

            <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-brand-dark">
                ยอดชำระสุทธิ
            </span>
            <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{Number(receiptData.total_price).toLocaleString()}
            </span>
            </div>
        </div>
        </div>

        <div className="space-y-3 border border-brand-sand bg-white p-5 shadow-sm sm:px-10 sm:py-6">
        <button
            type="button"
            onClick={handleDownloadReceipt}
            disabled={downloadingReceipt}
            className="flex w-full items-center justify-center gap-2 bg-brand-accent py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover disabled:opacity-60 cursor-pointer"
        >
            {downloadingReceipt ? (
            <>
                <Loader2 className="h-4 w-4 animate-spin" />
                กำลังสร้างรูปภาพใบเสร็จ...
            </>
            ) : (
            <>
                <Download className="h-4 w-4" />
                บันทึกรูปภาพใบเสร็จ (PNG)
            </>
            )}
        </button>

        <div className="flex flex-col gap-3 sm:flex-row">
            <button
            type="button"
            onClick={() => onNavigate("track")}
            className="flex flex-1 items-center justify-center gap-2 bg-brand-dark py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-cream uppercase transition-colors hover:bg-brand-dark/90 cursor-pointer"
            >
            <Search className="h-4 w-4" />
            ไปหน้าติดตามสถานะ
            </button>
            <button
            type="button"
            onClick={() => {
                setReceiptData(null);
                setStep(1);
                setCart([]);
                resetItemForm();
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

// ส่วนแสดงรายการสินค้าในตะกร้า (ใช้ร่วมกันทั้ง Desktop Sidebar และ Mobile Drawer)
const renderCartItemsList = () => {
    if (cart.length === 0) {
    return (
        <div className="py-8 text-center text-xs leading-relaxed text-brand-dark/60">
        ยังไม่มีสินค้าในตะกร้า
        <br />
        เลือกสีและไซส์เสื้อแล้วกด &ldquo;เพิ่มลงตะกร้า&rdquo;
        </div>
    );
    }

    return (
    <div className="max-h-72 divide-y divide-brand-sand/70 overflow-y-auto pr-1">
        {cart.map((item) => {
        const isEditingThis = editingItemId === item.id;
        const extraPrice = item.unitPrice - SHIRT_PRICE;
        const effectiveUnitPrice = activeBasePrice + extraPrice;

        return (
            <div
            key={item.id}
            className={`flex items-start justify-between gap-3 py-3 transition-colors ${
                isEditingThis ? "bg-brand-cream/80 px-2 -mx-2 rounded" : ""
            }`}
            >
            <div className="flex items-start gap-2.5">
                <span
                className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border border-brand-dark/30"
                style={{ backgroundColor: item.colorHex }}
                />
                <div>
                <div className="flex items-center gap-1.5">
                    <p className="text-xs font-bold text-brand-dark">
                    {item.style} ({item.size})
                    </p>
                    {isEditingThis && (
                    <span className="bg-brand-accent px-1.5 py-0.5 text-[9px] font-semibold text-brand-cream uppercase">
                        กำลังแก้ไข
                    </span>
                    )}
                </div>
                <p className="mt-0.5 text-[11px] text-brand-dark/75">
                    ชื่อ: {item.name} • เบอร์: {item.number}
                </p>
                {step === 1 ? (
                    <div className="mt-1.5 flex items-center gap-2">
                    <div className="flex items-center border border-brand-sand bg-white">
                        <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.id, -1)}
                        className="px-2 py-0.5 text-[11px] font-bold hover:bg-brand-cream cursor-pointer"
                        >
                        −
                        </button>
                        <span className="px-2 text-[11px] font-semibold">
                        {item.qty}
                        </span>
                        <button
                        type="button"
                        onClick={() => handleUpdateCartQty(item.id, 1)}
                        className="px-2 py-0.5 text-[11px] font-bold hover:bg-brand-cream cursor-pointer"
                        >
                        +
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => handleStartEditItem(item)}
                        className="inline-flex items-center gap-1 rounded border border-brand-sand bg-white px-2 py-0.5 text-[11px] font-medium text-brand-dark hover:border-brand-accent hover:text-brand-accent cursor-pointer"
                        title="แก้ไขรายการนี้"
                    >
                        <Pencil className="h-3 w-3" />
                        <span>แก้ไข</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => handleRemoveCartItem(item.id)}
                        className="p-0.5 text-brand-dark/40 hover:text-red-600 cursor-pointer"
                        title="ลบรายการ"
                    >
                        <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    </div>
                ) : (
                    <p className="mt-0.5 text-[11px] text-brand-dark/65">
                    จำนวน {item.qty} ตัว (฿{effectiveUnitPrice}/ตัว)
                    </p>
                )}
                </div>
            </div>

            <div className="text-right">
                <span className="text-xs font-bold text-brand-dark">
                ฿{(effectiveUnitPrice * item.qty).toLocaleString()}
                </span>
                {discountPerShirt > 0 && (
                <p className="text-[10px] text-brand-dark/45 line-through">
                    ฿{(item.unitPrice * item.qty).toLocaleString()}
                </p>
                )}
            </div>
            </div>
        );
        })}
    </div>
    );
};

// =========================================================
// 3-STEP CHECKOUT WIZARD (COMPACT HEADER + MOBILE STICKY BAR)
// =========================================================
return (
    <div className="space-y-5 pb-28 lg:pb-12">
    {/* Compact Header + 3-Step Progress Bar ในแถวเดียว */}
    <div className="flex flex-col justify-between gap-4 border-b border-brand-sand pb-4 md:flex-row md:items-center">
        <div>
        <p className="text-[10px] font-semibold tracking-[0.22em] text-brand-accent uppercase">
            KWOLF KMITL • PRE-ORDER
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
            สั่ง Pre-Order เสื้อ
        </h1>
        </div>

        {/* Step Indicator แบบกะทัดรัด */}
        <div className="grid grid-cols-3 gap-2 sm:w-96 sm:gap-3">
        {CHECKOUT_STEPS.map((s) => {
            const isCurrent = step === s.id;
            const isCompleted = step > s.id;
            return (
            <div
                key={s.id}
                className={`border-b-2 pb-1.5 transition-colors ${
                isCurrent
                    ? "border-brand-accent"
                    : isCompleted
                    ? "border-brand-dark"
                    : "border-brand-sand"
                }`}
            >
                <div className="flex items-center gap-1.5">
                <span
                    className={`flex h-4 w-4 items-center justify-center text-[10px] font-bold ${
                    isCurrent
                        ? "bg-brand-accent text-brand-cream"
                        : isCompleted
                        ? "bg-brand-dark text-brand-cream"
                        : "bg-brand-sand/70 text-brand-dark/60"
                    }`}
                >
                    {isCompleted ? <Check className="h-2.5 w-2.5" /> : s.id}
                </span>
                <span
                    className={`truncate text-xs font-semibold ${
                    isCurrent || isCompleted
                        ? "text-brand-dark"
                        : "text-brand-dark/45"
                    }`}
                >
                    {s.label}
                </span>
                </div>
            </div>
            );
        })}
        </div>
    </div>

    {/* โครงสร้าง 2 คอลัมน์: ซ้ายฟอร์มหลัก / ขวา Desktop Sticky Summary */}
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* =====================================================
            พื้นที่หลักฝั่งซ้าย (7 ส่วน) เปลี่ยนตาม Step 1 -> 2 -> 3
        ===================================================== */}
        <div className="lg:col-span-7">
        {/* ---------------------------------------------------
            STEP 1: เลือกสี ไซส์ สกรีนชื่อ-เบอร์ & เพิ่มลงตะกร้า
        --------------------------------------------------- */}
        {step === 1 && (
            <form
            onSubmit={handleAddToCart}
            className={`border bg-white p-5 shadow-xs sm:p-7 transition-colors ${
                editingItemId
                ? "border-brand-accent ring-1 ring-brand-accent/40"
                : "border-brand-sand"
            }`}
            >
            <div className="flex items-center justify-between border-b border-brand-sand pb-3.5">
                <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-accent uppercase">
                    {editingItemId
                    ? "EDITING CART ITEM • แก้ไขรายการในตะกร้า"
                    : "STEP 01 OF 03"}
                </span>
                <h2 className="text-lg font-bold text-brand-dark sm:text-xl">
                    {editingItemId
                    ? "แก้ไขแบบเสื้อและการสกรีน"
                    : "เลือกแบบเสื้อและการสกรีน"}
                </h2>
                </div>
                <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{currentUnitPrice}
                </span>
            </div>

            <div className="mt-5 space-y-5">
                {/* 1. เลือกสีเสื้อ */}
                <div>
                <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    1. เลือกสีเสื้อ (Colorway)
                </label>
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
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
                            className="h-5 w-5 shrink-0 rounded-full border border-brand-dark/25"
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
                    รอบอก {currentSizeObj.chest} • ยาว{" "}
                    {currentSizeObj.length}
                    </span>
                </div>

                <div className="mt-2.5 grid grid-cols-4 gap-2 sm:grid-cols-7">
                    {SHIRT_SIZES.map((s) => {
                    const active = s.label === selectedSize;
                    return (
                        <button
                        type="button"
                        key={s.label}
                        onClick={() => setSelectedSize(s.label)}
                        className={`flex flex-col items-center justify-center border py-2 text-xs transition-all cursor-pointer ${
                            active
                            ? "border-brand-dark bg-brand-dark text-brand-cream font-bold"
                            : "border-brand-sand bg-white text-brand-dark hover:border-brand-dark"
                        }`}
                        >
                        <span>{s.label}</span>
                        {s.extraPrice > 0 && (
                            <span
                            className={`text-[10px] ${
                                active
                                ? "text-brand-sand"
                                : "text-brand-accent"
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
                <div className="space-y-4 border-t border-brand-sand/70 pt-4">
                <div>
                    <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                    3. ชื่อสกรีนด้านหลัง (เว้นว่างได้)
                    </label>
                    <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder={CUSTOMIZATION_CONFIG.namePlaceholder}
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                    {customName.trim().length >
                    CUSTOMIZATION_CONFIG.recommendedNameMaxLength && (
                    <p className="mt-1 text-xs text-amber-700">
                        * ชื่อยาวเกิน{" "}
                        {CUSTOMIZATION_CONFIG.recommendedNameMaxLength}{" "}
                        ตัวอักษร ตัวอักษรบนเสื้อจริงอาจถูกบีบให้แคบลง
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
                        className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                    </div>

                    <div>
                    <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                        5. จำนวน (ตัว)
                    </label>
                    <div className="mt-1.5 flex items-center border border-brand-sand bg-white">
                        <button
                        type="button"
                        onClick={() =>
                            setQuantity(Math.max(1, quantity - 1))
                        }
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
                    <div className="flex items-start gap-2.5 border-l-2 border-brand-accent bg-brand-cream p-3 text-xs leading-relaxed text-brand-dark/90">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                    <p>{CUSTOMIZATION_CONFIG.fontDisclaimer}</p>
                    </div>
                )}
                </div>

                {itemError && (
                <p className="text-xs font-medium text-red-600">
                    {itemError}
                </p>
                )}

                {editingItemId ? (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                    <button
                    type="button"
                    onClick={resetItemForm}
                    className="flex items-center justify-center gap-1.5 border border-brand-dark px-5 py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-cream cursor-pointer"
                    >
                    <X className="h-4 w-4" />
                    ยกเลิก
                    </button>
                    <button
                    type="submit"
                    className="flex flex-1 items-center justify-center gap-2 bg-brand-accent py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover cursor-pointer"
                    >
                    <Check className="h-4 w-4" />
                    บันทึกการแก้ไข (฿
                    {(currentUnitPrice * quantity).toLocaleString()})
                    </button>
                </div>
                ) : (
                <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 bg-brand-dark py-3.5 text-xs font-semibold tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
                >
                    <Plus className="h-4 w-4" />
                    เพิ่มลงตะกร้า (฿
                    {(currentUnitPrice * quantity).toLocaleString()})
                </button>
                )}
            </div>
            </form>
        )}

        {/* ---------------------------------------------------
            STEP 2: ข้อมูลผู้สั่งซื้อ & ช่องทางรับสินค้า
        --------------------------------------------------- */}
        {step === 2 && (
            <form
            onSubmit={goToStep3}
            className="space-y-5 border border-brand-sand bg-white p-5 shadow-xs sm:p-7"
            >
            <div className="border-b border-brand-sand pb-3.5">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-accent uppercase">
                STEP 02 OF 03
                </span>
                <h2 className="text-lg font-bold text-brand-dark sm:text-xl">
                ข้อมูลผู้สั่งซื้อ & ช่องทางการรับสินค้า
                </h2>
            </div>

            <div className="space-y-4">
                <div>
                <label className="block text-xs font-semibold text-brand-dark">
                    รหัสนักศึกษา สจล. *{" "}
                    <span className="font-normal text-brand-dark/60">
                    (บุคคลทั่วไปใส่ -)
                    </span>
                </label>
                <input
                    required
                    type="text"
                    maxLength={8}
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="เช่น 67010123 (กรณีไม่มีให้ใส่ -)"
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
                    อีเมล *{" "}
                    <span className="font-normal text-brand-dark/60">
                        (บุคคลทั่วไปสามารถใช้ @gmail.com ได้)
                    </span>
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
                <div className="pt-1">
                <label className="block text-xs font-semibold text-brand-dark">
                    ช่องทางการรับสินค้า *
                </label>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex flex-col items-start border p-3.5 text-left transition-all cursor-pointer ${
                        deliveryMethod === "pickup"
                        ? "border-brand-accent bg-brand-cream ring-1 ring-brand-accent"
                        : "border-brand-sand bg-white"
                    }`}
                    >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-brand-dark">
                        <MapPin className="h-4 w-4 text-brand-accent" />
                        นัดรับที่ KMITL
                    </span>
                    <span className="mt-1 text-xs text-brand-dark/70">
                        ฟรีไม่มีค่าจัดส่ง
                    </span>
                    </button>

                    <button
                    type="button"
                    onClick={() => setDeliveryMethod("shipping")}
                    className={`flex flex-col items-start border p-3.5 text-left transition-all cursor-pointer ${
                        deliveryMethod === "shipping"
                        ? "border-brand-accent bg-brand-cream ring-1 ring-brand-accent"
                        : "border-brand-sand bg-white"
                    }`}
                    >
                    <span className="flex items-center gap-1.5 text-xs font-bold text-brand-dark">
                        <Truck className="h-4 w-4 text-brand-accent" />
                        จัดส่งพัสดุ
                    </span>
                    <span className="mt-1 text-xs font-medium text-brand-accent">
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

            {stepError && (
                <div className="flex items-start gap-2 border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <p>{stepError}</p>
                </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                type="button"
                onClick={() => {
                    setStepError("");
                    setStep(1);
                }}
                className="flex items-center justify-center gap-2 border border-brand-dark px-6 py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-cream cursor-pointer"
                >
                <ArrowLeft className="h-4 w-4" />
                ย้อนกลับไปแก้ไขเสื้อ
                </button>

                <button
                type="submit"
                className="flex flex-1 items-center justify-center gap-2 bg-brand-dark py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
                >
                <span>ถัดไป: ชำระเงิน</span>
                <ArrowRight className="h-4 w-4" />
                </button>
            </div>
            </form>
        )}

        {/* ---------------------------------------------------
            STEP 3: ชำระเงินผ่าน Dynamic QR & อัปโหลดสลิป
        --------------------------------------------------- */}
        {step === 3 && (
            <form
            onSubmit={handleSubmitOrder}
            className="space-y-5 border border-brand-sand bg-white p-5 shadow-xs sm:p-7"
            >
            <div className="border-b border-brand-sand pb-3.5">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-brand-accent uppercase">
                STEP 03 OF 03
                </span>
                <h2 className="text-lg font-bold text-brand-dark sm:text-xl">
                ชำระเงินผ่าน QR พร้อมเพย์ & อัปโหลดสลิป
                </h2>
            </div>

            {/* กล่อง Dynamic PromptPay QR */}
            <div className="border border-brand-sand bg-brand-cream/40 p-5 text-center">
                <div className="flex items-center justify-center gap-1.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
                <QrCode className="h-4 w-4 text-brand-accent" />
                สแกนจ่ายยอดสุทธิ ฿{totalPrice.toLocaleString()}
                </div>

                {totalBulkSavings > 0 && (
                <p className="mt-1 text-xs font-medium text-emerald-700">
                    รวมส่วนลดสั่งหลายตัวแล้ว (ประหยัดไป ฿
                    {totalBulkSavings.toLocaleString()})
                </p>
                )}

                {qrDataUrl && (
                <div className="mt-4 flex flex-col items-center">
                    <div className="border border-brand-sand bg-white p-3 shadow-xs">
                    <img
                        src={qrDataUrl}
                        alt="PromptPay QR Code"
                        className="h-52 w-52 object-contain"
                    />
                    </div>
                    <a
                    href={qrDataUrl}
                    download={`KWOLF-QR-${totalPrice}THB.png`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-brand-accent hover:underline"
                    >
                    <Download className="h-3.5 w-3.5" />
                    บันทึกรูป QR Code ลงเครื่อง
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

            {/* อัปโหลดสลิป */}
            <div>
                <label className="block text-xs font-semibold text-brand-dark">
                อัปโหลดสลิปการโอนเงิน *
                </label>
                <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-brand-dark/40 bg-brand-cream/30 p-6 text-center transition-colors hover:border-brand-accent hover:bg-brand-cream/70">
                {slipPreview ? (
                    <div className="space-y-2">
                    <img
                        src={slipPreview}
                        alt="Slip Preview"
                        className="mx-auto max-h-52 object-contain"
                    />
                    <p className="text-xs font-medium text-brand-accent">
                        คลิกเพื่อเปลี่ยนรูปสลิป
                    </p>
                    </div>
                ) : (
                    <>
                    <Upload className="h-7 w-7 text-brand-accent" />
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

            {submitting && (
                <div className="space-y-2.5 border border-brand-sand bg-brand-cream/70 p-4">
                <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-semibold text-brand-dark">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-accent" />
                    {submitStageText}
                    </span>
                    <span className="font-mono font-bold text-brand-accent">
                    {Math.round(submitProgress)}%
                    </span>
                </div>

                {/* แถบ Progress Bar */}
                <div className="h-2 w-full overflow-hidden bg-brand-sand/70">
                    <div
                    className="h-full bg-brand-accent transition-all duration-500 ease-out"
                    style={{
                        width: `${Math.min(100, Math.round(submitProgress))}%`,
                    }}
                    />
                </div>

                <p className="text-[11px] text-brand-dark/65">
                    กรุณาอย่าปิดหรือรีเฟรชหน้าจอนี้ ระบบกำลังตรวจสอบสลิปอัตโนมัติ
                </p>
                </div>
            )}

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                type="button"
                disabled={submitting}
                onClick={() => {
                    setSubmitError("");
                    setStep(2);
                }}
                className="flex items-center justify-center gap-2 border border-brand-dark px-6 py-4 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-cream disabled:opacity-50 cursor-pointer"
                >
                <ArrowLeft className="h-4 w-4" />
                ย้อนกลับ
                </button>

                <button
                type="submit"
                disabled={submitting}
                className="flex flex-1 items-center justify-center gap-2 bg-brand-accent py-4 text-xs font-semibold tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                {submitting ? (
                    <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    กำลังตรวจสอบสลิปและบันทึกข้อมูล...
                    </>
                ) : (
                    <span>
                    ยืนยันการสั่งซื้อ (฿{totalPrice.toLocaleString()})
                    </span>
                )}
                </button>
            </div>
            </form>
        )}
        </div>

        {/* =====================================================
            กล่องสรุปรายการฝั่งขวา (เฉพาะหน้าจอ Desktop lg+)
        ===================================================== */}
        <div className="hidden space-y-4 border border-brand-sand bg-white p-6 shadow-xs sm:p-7 lg:sticky lg:top-24 lg:col-span-5 lg:block">
        <div className="flex items-center justify-between border-b border-brand-sand pb-3.5">
            <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-brand-accent" />
            <h2 className="text-base font-bold text-brand-dark">
                สรุปรายการ ({totalQty} ตัว)
            </h2>
            </div>
            {step === 1 && cart.length > 0 && (
            <button
                type="button"
                onClick={() => {
                resetItemForm();
                setCart([]);
                }}
                className="text-xs text-brand-dark/60 hover:text-red-600 cursor-pointer"
            >
                ล้างตะกร้า
            </button>
            )}
        </div>

        {/* แถบสถานะโปรโมชั่น Bulk Order Pricing */}
        <div className="flex items-start gap-2 border border-brand-sand bg-brand-cream/80 px-3 py-2 text-[11px] text-brand-dark">
            <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-accent" />
            <span>{getPromoHintText()}</span>
        </div>

        {renderCartItemsList()}

        <div className="space-y-2 border-t border-brand-sand pt-4 text-xs">
            <div className="flex justify-between text-brand-dark/80">
            <span>ค่าเสื้อราคาปกติ ({totalQty} ตัว)</span>
            <span>฿{regularSubtotal.toLocaleString()}</span>
            </div>
            {totalBulkSavings > 0 && (
            <div className="flex justify-between font-medium text-emerald-700">
                <span>
                ส่วนลดสั่งหลายตัว (เรต ฿{activeBasePrice}/ตัว)
                </span>
                <span>−฿{totalBulkSavings.toLocaleString()}</span>
            </div>
            )}
            <div className="flex justify-between text-brand-dark/80">
            <span>
                ค่าจัดส่ง (
                {deliveryMethod === "shipping"
                ? "จัดส่งพัสดุ"
                : "นัดรับ KMITL"}
                )
            </span>
            <span>{shippingCost === 0 ? "ฟรี" : `฿${shippingCost}`}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-brand-sand pt-3">
            <span className="text-sm font-bold text-brand-dark">
                ยอดรวมสุทธิ
            </span>
            <span className="font-serif text-2xl font-bold text-brand-accent">
                ฿{totalPrice.toLocaleString()}
            </span>
            </div>
        </div>

        {step === 3 && (
            <div className="space-y-1 border-t border-brand-sand pt-3 text-[11px] text-brand-dark/75">
            <p className="font-semibold text-brand-dark">
                ผู้สั่งซื้อ: {fullName} ({studentId})
            </p>
            <p>
                โทร: {phone} • {email}
            </p>
            <p>
                รับสินค้า:{" "}
                {deliveryMethod === "shipping"
                ? `จัดส่งที่ ${shippingAddress}`
                : `นัดรับที่ ${CLUB_INFO.pickupLocation}`}
            </p>
            </div>
        )}

        {step === 1 && (
            <div className="pt-2">
            {stepError && (
                <p className="mb-2.5 text-xs font-medium text-red-600">
                {stepError}
                </p>
            )}
            <button
                type="button"
                onClick={goToStep2}
                className="flex w-full items-center justify-center gap-2 bg-brand-accent py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover cursor-pointer"
            >
                <span>ถัดไป: กรอกข้อมูลผู้สั่งซื้อ</span>
                <ArrowRight className="h-4 w-4" />
            </button>
            </div>
        )}
        </div>
    </div>

    {/* =====================================================
        MOBILE STICKY FOOTER CART & DRAWER (เฉพาะหน้าจอมือถือ < lg)
    ===================================================== */}
    {mobileCartOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/55 lg:hidden">
        <div className="max-h-[82vh] w-full rounded-t-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-brand-sand pb-3">
            <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-brand-accent" />
                <h3 className="text-sm font-bold text-brand-dark">
                รายการในตะกร้า ({totalQty} ตัว)
                </h3>
            </div>
            <div className="flex items-center gap-3">
                {step === 1 && cart.length > 0 && (
                <button
                    type="button"
                    onClick={() => {
                    resetItemForm();
                    setCart([]);
                    }}
                    className="text-xs text-brand-dark/60 hover:text-red-600 cursor-pointer"
                >
                    ล้างตะกร้า
                </button>
                )}
                <button
                type="button"
                onClick={() => setMobileCartOpen(false)}
                className="rounded-full p-1 text-brand-dark hover:bg-brand-cream cursor-pointer"
                >
                <X className="h-5 w-5" />
                </button>
            </div>
            </div>

            <div className="mt-2.5 flex items-start gap-2 border border-brand-sand bg-brand-cream/80 px-3 py-2 text-[11px] text-brand-dark">
            <Tag className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-accent" />
            <span>{getPromoHintText()}</span>
            </div>

            <div className="my-2">{renderCartItemsList()}</div>

            <div className="space-y-1.5 border-t border-brand-sand pt-3 text-xs">
            <div className="flex justify-between text-brand-dark/75">
                <span>ค่าเสื้อราคาปกติ ({totalQty} ตัว)</span>
                <span>฿{regularSubtotal.toLocaleString()}</span>
            </div>
            {totalBulkSavings > 0 && (
                <div className="flex justify-between font-medium text-emerald-700">
                <span>ส่วนลดสั่งหลายตัว (เรต ฿{activeBasePrice}/ตัว)</span>
                <span>−฿{totalBulkSavings.toLocaleString()}</span>
                </div>
            )}
            <div className="flex justify-between text-brand-dark/75">
                <span>ค่าจัดส่ง</span>
                <span>{shippingCost === 0 ? "ฟรี" : `฿${shippingCost}`}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-brand-sand pt-2">
                <span className="text-sm font-bold text-brand-dark">
                ยอดรวมสุทธิ
                </span>
                <span className="font-serif text-xl font-bold text-brand-accent">
                ฿{totalPrice.toLocaleString()}
                </span>
            </div>
            </div>

            {step === 1 && (
            <button
                type="button"
                onClick={goToStep2}
                className="mt-4 flex w-full items-center justify-center gap-2 bg-brand-accent py-3.5 text-xs font-semibold tracking-[0.15em] text-brand-cream uppercase cursor-pointer"
            >
                <span>ถัดไป: กรอกข้อมูลผู้สั่งซื้อ</span>
                <ArrowRight className="h-4 w-4" />
            </button>
            )}
        </div>
        </div>
    )}

    {/* Sticky Footer Bar ติดขอบล่างจอมือถือตลอดเวลา */}
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-sand bg-white/95 px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] backdrop-blur-xs lg:hidden">
        {stepError && step === 1 && (
        <p className="mb-1.5 text-center text-[11px] font-medium text-red-600">
            {stepError}
        </p>
        )}
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
        >
            <div className="relative flex h-10 w-10 items-center justify-center bg-brand-cream text-brand-dark">
            <ShoppingBag className="h-5 w-5 text-brand-accent" />
            <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-dark px-1 text-[10px] font-bold text-brand-cream">
                {totalQty}
            </span>
            </div>
            <div>
            <div className="flex items-center gap-1 text-[11px] text-brand-dark/70">
                <span>ดูตะกร้าสินค้า</span>
                {totalBulkSavings > 0 && (
                <span className="font-semibold text-emerald-700">
                    (ลด ฿{totalBulkSavings})
                </span>
                )}
                <ChevronUp className="h-3.5 w-3.5" />
            </div>
            <p className="font-serif text-lg font-bold leading-tight text-brand-accent">
                ฿{totalPrice.toLocaleString()}
            </p>
            </div>
        </button>

        {step === 1 ? (
            <button
            type="button"
            onClick={goToStep2}
            className="flex items-center gap-2 bg-brand-accent px-5 py-3 text-xs font-semibold tracking-[0.12em] text-brand-cream uppercase transition-colors hover:bg-brand-accent-hover cursor-pointer"
            >
            <span>ถัดไป</span>
            <ArrowRight className="h-4 w-4" />
            </button>
        ) : (
            <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            className="border border-brand-dark px-4 py-2.5 text-xs font-semibold text-brand-dark uppercase cursor-pointer"
            >
            รายละเอียดบิล
            </button>
        )}
        </div>
    </div>
    </div>
);
}