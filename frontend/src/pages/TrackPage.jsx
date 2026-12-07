import { useState } from "react";
import {
Search,
Hash,
Clock,
CheckCircle2,
Truck,
MapPin,
AlertCircle,
Loader2,
ShoppingBag,
Copy,
Check,
ShieldCheck,
} from "lucide-react";
import { CLUB_INFO } from "../data/products";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function TrackPage({ onNavigate }) {
const [orderIdInput, setOrderIdInput] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [order, setOrder] = useState(null);
const [copiedId, setCopiedId] = useState(false);

const handleSearch = async (e) => {
    e.preventDefault();
    setError("");
    setOrder(null);

    const cleanId = orderIdInput.trim().toUpperCase();
    if (!cleanId) {
    setError("กรุณากรอกเลข Order ID ที่ได้รับจากใบเสร็จ (เช่น ORD-001)");
    return;
    }

    setLoading(true);
    try {
    const response = await fetch(
        `${API_BASE_URL}/api/orders/${encodeURIComponent(cleanId)}`
    );
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.detail || "ไม่พบข้อมูลคำสั่งซื้อที่ระบุ");
    }

    setOrder(data);
    } catch (err) {
    setError(err.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง");
    } finally {
    setLoading(false);
    }
};

const handleCopyOrderId = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
};

// คำนวณขั้นสถานะปัจจุบันจาก payment_status และ pickup_status ใน Google Sheets
const getProgressSteps = (orderData) => {
    const isPaid =
    String(orderData.payment_status || "").toUpperCase() === "VERIFIED";
    const pickupRaw = String(orderData.pickup_status || "").toUpperCase();
    const isCompleted =
    pickupRaw === "CLAIMED" ||
    pickupRaw === "SHIPPED" ||
    pickupRaw === "COMPLETED" ||
    pickupRaw === "DELIVERED";

    return [
    {
        label: "ยืนยันยอดชำระ",
        sub: isPaid ? "ตรวจสอบสลิปเรียบร้อย" : "รอตรวจสอบยอดเงิน",
        done: isPaid,
    },
    {
        label: "ดำเนินการผลิต",
        sub: isPaid ? "ส่งยอดผลิตเสื้อตามไซส์" : "รอดำเนินการ",
        done: isPaid,
    },
    {
        label:
        orderData.delivery_method === "shipping"
            ? "จัดส่งพัสดุแล้ว"
            : "รับเสื้อเรียบร้อย",
        sub: isCompleted
        ? "เสร็จสมบูรณ์"
        : orderData.delivery_method === "shipping"
        ? "รอจัดส่งตามรอบ"
        : "รอเปิดนัดรับที่ KMITL",
        done: isCompleted,
    },
    ];
};

return (
    <div className="mx-auto max-w-3xl space-y-8 pb-16">
    {/* Header */}
    <div className="border-b border-brand-sand pb-6 text-center">
        <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
        ORDER TRACKING • KWOLF KMITL
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
        ตรวจสอบสถานะคำสั่งซื้อ
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm font-light text-brand-dark/80">
        กรอกเลข Order ID ที่ได้รับจากหน้าใบเสร็จ E-Receipt เพื่อตรวจสอบรายละเอียดและสถานะออเดอร์ของคุณ
        </p>
    </div>

    {/* กล่องค้นหาด้วย Order ID */}
    <form
        onSubmit={handleSearch}
        className="border border-brand-sand bg-white p-6 shadow-xs sm:p-8"
    >
        <label className="block text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase">
        เลขที่คำสั่งซื้อ (Order ID)
        </label>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
            <Hash className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-dark/45" />
            <input
            type="text"
            required
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="กรอก Order ID เช่น ORD-001"
            className="w-full border border-brand-sand bg-brand-cream/40 py-3.5 pl-10 pr-4 font-mono text-sm uppercase text-brand-dark placeholder:font-sans placeholder:normal-case placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
            />
        </div>

        <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 bg-brand-dark px-8 py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-cream uppercase transition-colors hover:bg-brand-accent disabled:opacity-50 cursor-pointer"
        >
            {loading ? (
            <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>กำลังค้นหา...</span>
            </>
            ) : (
            <>
                <Search className="h-4 w-4" />
                <span>ตรวจสอบสถานะ</span>
            </>
            )}
        </button>
        </div>

        {error && (
        <div className="mt-4 flex items-start gap-2.5 border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
        </div>
        )}
    </form>

    {/* แสดงผลลัพธ์คำสั่งซื้อ */}
    {order && (
        <div className="border border-brand-sand bg-white p-6 shadow-xs sm:p-8">
        {/* หัวการ์ด: Order ID + Badge สถานะการชำระเงิน */}
        <div className="flex flex-col justify-between gap-4 border-b border-brand-sand pb-5 sm:flex-row sm:items-center">
            <div>
            <div className="flex items-center gap-2.5">
                <span className="font-serif text-2xl font-bold text-brand-accent sm:text-3xl">
                {order.order_id}
                </span>
                <button
                type="button"
                onClick={() => handleCopyOrderId(order.order_id)}
                className="rounded border border-brand-sand bg-brand-cream/50 p-1.5 text-brand-dark/70 hover:text-brand-dark cursor-pointer"
                title="คัดลอก Order ID"
                >
                {copiedId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                    <Copy className="h-3.5 w-3.5" />
                )}
                </button>
                <span className="bg-brand-cream px-2.5 py-0.5 font-mono text-xs font-semibold text-brand-dark">
                #{order.track_id}
                </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-xs text-brand-dark/65">
                <Clock className="h-3.5 w-3.5" />
                สั่งซื้อเมื่อ: {order.timestamp}
            </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 sm:self-center">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>
                {order.payment_status === "VERIFIED"
                ? "ชำระเงินแล้ว (VERIFIED)"
                : order.payment_status}
            </span>
            </div>
        </div>

        {/* แถบ Progress สถานะ 3 ขั้นตอน */}
        <div className="my-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {getProgressSteps(order).map((st, idx) => (
            <div
                key={idx}
                className={`border-t-2 pt-3 ${
                st.done ? "border-brand-accent" : "border-brand-sand"
                }`}
            >
                <div className="flex items-center gap-1.5">
                <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                    st.done ? "text-brand-accent" : "text-brand-sand"
                    }`}
                />
                <span
                    className={`text-xs font-bold ${
                    st.done ? "text-brand-dark" : "text-brand-dark/45"
                    }`}
                >
                    {st.label}
                </span>
                </div>
                <p className="mt-1 pl-5.5 text-[11px] text-brand-dark/65">
                {st.sub}
                </p>
            </div>
            ))}
        </div>

        {/* รายการเสื้อที่สั่งซื้อ */}
        <div className="space-y-3 border-y border-brand-sand py-5">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.15em] text-brand-dark/70 uppercase">
            <ShoppingBag className="h-3.5 w-3.5 text-brand-accent" />
            รายการสินค้าที่สั่งซื้อ
            </p>
            <div className="divide-y divide-brand-sand/60">
            {order.items?.map((item, idx) => (
                <div
                key={idx}
                className="flex items-center justify-between py-3 text-sm"
                >
                <div>
                    <p className="font-semibold text-brand-dark">
                    {item.style} — ไซส์ {item.size}
                    </p>
                    <p className="text-xs text-brand-dark/75">
                    ชื่อสกรีน:{" "}
                    <span className="font-medium text-brand-dark">
                        {item.name}
                    </span>{" "}
                    • เบอร์:{" "}
                    <span className="font-medium text-brand-dark">
                        {item.number}
                    </span>
                    </p>
                </div>
                <span className="font-semibold text-brand-dark">
                    × {item.qty}
                </span>
                </div>
            ))}
            </div>
        </div>

        {/* ข้อมูลผู้สั่งซื้อ & การรับสินค้า */}
        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
            <div className="space-y-1.5 text-brand-dark/80">
            <p className="font-semibold text-brand-dark">
                ผู้สั่งซื้อ: {order.full_name}
                {order.student_id && order.student_id !== "-"
                ? ` (${order.student_id})`
                : ""}
            </p>
            {order.phone && <p>เบอร์โทรศัพท์: {order.phone}</p>}
            <p className="flex items-start gap-1.5 pt-0.5">
                {order.delivery_method === "shipping" ? (
                <>
                    <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-accent" />
                    <span>จัดส่งพัสดุ: {order.shipping_address}</span>
                </>
                ) : (
                <>
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-accent" />
                    <span>นัดรับที่ {CLUB_INFO.pickupLocation}</span>
                </>
                )}
            </p>
            </div>

            <div className="flex flex-col justify-between sm:items-end">
            <div className="sm:text-right">
                <span className="text-brand-dark/65">ยอดชำระสุทธิ: </span>
                <span className="font-serif text-xl font-bold text-brand-accent">
                ฿{Number(order.total_price).toLocaleString()}
                </span>
            </div>

            <div className="mt-2 inline-block bg-brand-cream px-3 py-1.5 text-[11px] font-medium text-brand-dark">
                สถานะรับสินค้า:{" "}
                <span className="font-bold text-brand-accent">
                {order.pickup_status === "CLAIMED"
                    ? "รับสินค้าแล้ว"
                    : order.pickup_status === "SHIPPED"
                    ? "จัดส่งพัสดุแล้ว"
                    : "ยังไม่รับสินค้า (UNCLAIMED)"}
                </span>
            </div>
            </div>
        </div>
        </div>
    )}

    {/* ลิงก์กลับไปสั่งซื้อเพิ่มเติม */}
    <div className="pt-2 text-center">
        <button
        type="button"
        onClick={() => onNavigate("order")}
        className="text-xs font-medium tracking-wider text-brand-dark/70 underline-offset-4 hover:text-brand-accent hover:underline cursor-pointer"
        >
        ต้องการสั่งพรีออเดอร์เสื้อเพิ่มเติม? คลิกที่นี่ →
        </button>
    </div>
    </div>
);
}