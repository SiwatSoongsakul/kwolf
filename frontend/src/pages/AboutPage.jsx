import { useState } from "react";
import {
    MapPin,
    AtSign,
    Send,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ArrowUpRight,
    Clock,
    HelpCircle,
} from "lucide-react";
import { CLUB_INFO } from "../data/products";
import ScrollReveal from "../components/ScrollReveal";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const INQUIRY_TOPICS = [
"สอบถามสถานะการสั่งซื้อ / อัปเดตการจัดส่ง",
"แจ้งแก้ไขข้อมูล (ไซส์เสื้อ / ชื่อสกรีน / ที่อยู่)",
"ปัญหาการชำระเงิน / อัปโหลดสลิป",
"สอบถามรายละเอียดสินค้าและขนาดเสื้อ",
"เรื่องอื่นๆ",
];

const FAQ_ITEMS = [
{
    q: "สั่งพรีออเดอร์แล้ว สามารถแก้ไขไซส์หรือชื่อสกรีนภายหลังได้ไหม?",
    a: "สามารถแจ้งขอแก้ไขได้ก่อนวันปิดรอบพรีออเดอร์ โดยส่งข้อความผ่านแบบฟอร์มด้านข้างพร้อมระบุเลข Order ID (เช่น ORD-001) และรายละเอียดที่ต้องการแก้ไข",
},
{
    q: "ไม่มีรหัสนักศึกษา สจล. (บุคคลทั่วไป) สามารถสั่งซื้อได้หรือไม่?",
    a: "สั่งซื้อได้ตามปกติครับ ในขั้นตอนกรอกข้อมูลผู้สั่งซื้อ ให้ใส่เครื่องหมาย - (ขีด) ในช่องรหัสนักศึกษา และเลือกจัดส่งพัสดุหรือนัดรับได้ตามสะดวก",
},
{
    q: "หากลืมบันทึกหน้าจอ E-Receipt หรือทำเลข Order ID หายต้องทำอย่างไร?",
    a: "สามารถทักสอบถามทาง IG หรือส่งข้อความแจ้งชื่อ-นามสกุลและเบอร์โทรศัพท์ที่ใช้สั่งซื้อผ่านแบบฟอร์มติดต่อ เพื่อให้ทีมงานค้นหาเลข Order ID ให้ได้ครับ",
},
];

export default function AboutPage({ onNavigate }) {
const [senderName, setSenderName] = useState("");
const [contact, setContact] = useState("");
const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
const [message, setMessage] = useState("");

const [submitting, setSubmitting] = useState(false);
const [error, setError] = useState("");
const [inquiryId, setInquiryId] = useState("");

const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInquiryId("");

    if (senderName.trim().length < 2) {
    setError("กรุณากรอกชื่อ–นามสกุล หรือชื่อเล่นสำหรับติดต่อกลับ");
    return;
    }
    if (contact.trim().length < 3) {
    setError("กรุณากรอกช่องทางติดต่อกลับ (เช่น IG, Line ID, เบอร์โทร หรืออีเมล)");
    return;
    }
    if (message.trim().length < 5) {
    setError("กรุณากรอกรายละเอียดข้อความอย่างน้อย 5 ตัวอักษร");
    return;
    }

    setSubmitting(true);
    try {
    const response = await fetch(`${API_BASE_URL}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
        sender_name: senderName.trim(),
        contact: contact.trim(),
        topic,
        message: message.trim(),
        }),
    });

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.detail || "เกิดข้อผิดพลาดในการส่งข้อความ");
    }

    setInquiryId(data.inquiry_id || "RECEIVED");
    setSenderName("");
    setContact("");
    setMessage("");
    } catch (err) {
    setError(
        err.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง"
    );
    } finally {
    setSubmitting(false);
    }
};

return (
    <div className="mx-auto max-w-6xl space-y-16 pb-20">
    {/* =========================================================
        1. EDITORIAL HEADER
    ========================================================= */}
    <ScrollReveal className="border-b border-brand-sand pb-8">
        <p className="text-xs font-semibold tracking-[0.28em] text-brand-accent uppercase">
        ABOUT & INQUIRIES • ENGINEERING, KMITL
        </p>
        <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-brand-dark sm:text-5xl">
            KWOLF / ROOM K
        </h1>
        <p className="max-w-md text-sm font-light leading-relaxed text-brand-dark/80">
            ช่องทางข้อมูลอย่างเป็นทางการของชมรม KWOLF คณะวิศวกรรมศาสตร์ สจล.
            และศูนย์รับเรื่องสอบถามเกี่ยวกับการพรีออเดอร์เสื้อคอลเลกชัน 2026
        </p>
        </div>
    </ScrollReveal>

    {/* =========================================================
        2. SPLIT LAYOUT: ข้อมูลชมรม (ซ้าย 5 ส่วน) + ฟอร์มติดต่อ (ขวา 7 ส่วน)
    ========================================================= */}
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
        {/* ฝั่งซ้าย: ข้อมูลชมรม & ช่องทางติดต่อ */}
        <ScrollReveal delay={100} className="space-y-8 lg:col-span-5">
        <div className="space-y-4">
            <span className="text-[11px] font-semibold tracking-[0.25em] text-brand-accent uppercase">
            01 • OFFICIAL CHANNELS
            </span>
            <h2 className="text-2xl font-bold text-brand-dark">
            ข้อมูลติดต่อ & จุดนัดรับสินค้า
            </h2>
            <p className="text-sm font-light leading-relaxed text-brand-dark/80">
            หากมีข้อสงสัยเร่งด่วนหรือต้องการติดตามประกาศวันปิดรอบและกำหนดการรับเสื้อ
            สามารถติดตามได้โดยตรงผ่านช่องทางหลักของชมรม
            </p>
        </div>

        <div className="divide-y divide-brand-sand border-y border-brand-sand">
            {/* Instagram */}
            <a
            href={CLUB_INFO.igUrl}
            target="_blank"
            rel="noreferrer"
            className="group flex items-start justify-between py-5 transition-colors hover:bg-brand-sand/20"
            >
            <div className="flex items-start gap-3.5">
                <AtSign className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />
                <div>
                <p className="text-xs font-semibold tracking-[0.15em] text-brand-dark/65 uppercase">
                    INSTAGRAM OFFICIAL
                </p>
                <p className="mt-1 text-base font-bold text-brand-dark group-hover:text-brand-accent">
                    {CLUB_INFO.igHandle}
                </p>
                <p className="mt-0.5 text-xs font-light text-brand-dark/70">
                    อัปเดตวันปิดรอบ สถานะการผลิต และแจ้งนัดรับ
                </p>
                </div>
            </div>
            <ArrowUpRight className="h-4 w-4 text-brand-dark/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent" />
            </a>

            {/* จุดนัดรับสินค้า */}
            <div className="flex items-start gap-3.5 py-5">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />
            <div>
                <p className="text-xs font-semibold tracking-[0.15em] text-brand-dark/65 uppercase">
                PICKUP LOCATION (KMITL)
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-dark">
                {CLUB_INFO.pickupLocation}
                </p>
                <p className="mt-0.5 text-xs font-light text-brand-dark/70">
                สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง
                </p>
            </div>
            </div>

            {/* เวลาตอบกลับ */}
            <div className="flex items-start gap-3.5 py-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-accent" />
            <div>
                <p className="text-xs font-semibold tracking-[0.15em] text-brand-dark/65 uppercase">
                RESPONSE TIME
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-dark">
                ทีมงานตรวจสอบข้อความทุกวัน
                </p>
                <p className="mt-0.5 text-xs font-light text-brand-dark/70">
                โปรดระบุช่องทางติดต่อกลับที่ชัดเจน (IG / Line / เบอร์โทร)
                </p>
            </div>
            </div>
        </div>

        <div className="pt-2">
            <button
            type="button"
            onClick={() => onNavigate("track")}
            className="w-full border border-brand-dark py-3.5 text-xs font-semibold tracking-[0.18em] text-brand-dark uppercase transition-colors hover:bg-brand-dark hover:text-brand-cream cursor-pointer"
            >
            ตรวจสอบสถานะออเดอร์ด้วย Order ID
            </button>
        </div>
        </ScrollReveal>

        {/* ฝั่งขวา: แบบฟอร์มติดต่อสอบถาม (เชื่อมต่อ POST /api/inquiries) */}
        <ScrollReveal delay={220} className="lg:col-span-7">
        <div className="border border-brand-sand bg-white p-6 shadow-xs sm:p-9">
            <div className="border-b border-brand-sand pb-4">
            <span className="text-[11px] font-semibold tracking-[0.25em] text-brand-accent uppercase">
                02 • DIRECT MESSAGE
            </span>
            <h2 className="mt-1.5 text-xl font-bold text-brand-dark sm:text-2xl">
                ส่งข้อความติดต่อสอบถามทีมงาน
            </h2>
            </div>

            {inquiryId ? (
            <div className="my-6 space-y-5 border border-emerald-200 bg-emerald-50/70 p-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-emerald-800 uppercase">
                    MESSAGE SENT • {inquiryId}
                </p>
                <h3 className="mt-1 text-lg font-bold text-brand-dark">
                    ส่งข้อความเรียบร้อยแล้ว
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-brand-dark/75">
                    ระบบบันทึกข้อความของคุณเรียบร้อยแล้ว ทีมงานจะติดต่อกลับผ่านช่องทางที่คุณระบุไว้โดยเร็วที่สุด
                </p>
                </div>
                <button
                type="button"
                onClick={() => setInquiryId("")}
                className="border border-brand-dark bg-white px-6 py-2.5 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-dark hover:text-brand-cream cursor-pointer"
                >
                ส่งข้อความเพิ่มเติม
                </button>
            </div>
            ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                    <label className="block text-xs font-semibold text-brand-dark">
                    ชื่อผู้ติดต่อ *
                    </label>
                    <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="เช่น นนท์ / สมชาย ใจดี"
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-brand-dark">
                    ช่องทางติดต่อกลับ (IG / Line / เบอร์โทร) *
                    </label>
                    <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="เช่น IG: @yourname หรือ 08xxxxxxxx"
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                    />
                </div>
                </div>

                <div>
                <label className="block text-xs font-semibold text-brand-dark">
                    หัวข้อที่ต้องการติดต่อ *
                </label>
                <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark focus:border-brand-accent focus:bg-white focus:outline-none"
                >
                    {INQUIRY_TOPICS.map((t) => (
                    <option key={t} value={t}>
                        {t}
                    </option>
                    ))}
                </select>
                </div>

                <div>
                <label className="block text-xs font-semibold text-brand-dark">
                    รายละเอียดข้อความ *
                </label>
                <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="พิมพ์รายละเอียดคำถาม หรือระบุเลข Order ID (เช่น ORD-001) หากต้องการสอบถามเกี่ยวกับออเดอร์..."
                    className="mt-1.5 w-full border border-brand-sand bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/40 focus:border-brand-accent focus:bg-white focus:outline-none"
                />
                </div>

                {error && (
                <div className="flex items-start gap-2 border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                </div>
                )}

                <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2.5 bg-brand-dark py-4 text-xs font-semibold tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent disabled:opacity-50 cursor-pointer"
                >
                {submitting ? (
                    <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>กำลังส่งข้อความ...</span>
                    </>
                ) : (
                    <>
                    <Send className="h-4 w-4" />
                    <span>ส่งข้อความถึงทีมงาน</span>
                    </>
                )}
                </button>
            </form>
            )}
        </div>
        </ScrollReveal>
    </div>

    {/* =========================================================
        3. FAQ (คำถามที่พบบ่อย)
    ========================================================= */}
    <ScrollReveal delay={150} className="border-t border-brand-sand pt-12">
        <div className="flex items-center gap-2 text-brand-accent">
        <HelpCircle className="h-4 w-4" />
        <span className="text-xs font-semibold tracking-[0.25em] uppercase">
            FREQUENTLY ASKED QUESTIONS
        </span>
        </div>
        <h2 className="mt-2 text-2xl font-bold text-brand-dark">
        คำถามที่พบบ่อย
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {FAQ_ITEMS.map((item, idx) => (
            <div
            key={idx}
            className="border border-brand-sand bg-brand-cream/50 p-6"
            >
            <span className="font-mono text-xs font-bold text-brand-accent">
                Q0{idx + 1}.
            </span>
            <h3 className="mt-2 text-sm font-bold leading-snug text-brand-dark">
                {item.q}
            </h3>
            <p className="mt-2.5 text-xs font-light leading-relaxed text-brand-dark/80">
                {item.a}
            </p>
            </div>
        ))}
        </div>
    </ScrollReveal>
    </div>
);
}