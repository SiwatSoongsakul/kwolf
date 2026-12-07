import { useState } from "react";
import {
Send,
CheckCircle2,
AlertCircle,
Loader2,
ArrowUpRight,
Search,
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
    a: "สามารถแจ้งขอแก้ไขได้ก่อนวันปิดรอบพรีออเดอร์ โดยส่งข้อความผ่านแบบฟอร์มด้านบนพร้อมระบุเลข Order ID (เช่น ORD-001) และรายละเอียดที่ต้องการแก้ไข",
},
{
    q: "ไม่มีรหัสนักศึกษา สจล. (บุคคลทั่วไป) สามารถสั่งซื้อได้หรือไม่?",
    a: "สั่งซื้อได้ตามปกติครับ ในขั้นตอนกรอกข้อมูลผู้สั่งซื้อ ให้ใส่เครื่องหมาย - (ขีด) ในช่องรหัสนักศึกษา และเลือกจัดส่งพัสดุหรือนัดรับได้ตามสะดวก",
},
{
    q: "หากลืมบันทึกใบเสร็จ E-Receipt หรือทำเลข Order ID หายต้องทำอย่างไร?",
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
    <div className="mx-auto max-w-4xl space-y-20 pb-24 pt-4">
    {/* =========================================================
        1. HERO EDITORIAL STATEMENT (สไตล์ภาพที่ 1 ส่วนบน)
    ========================================================= */}
    <ScrollReveal className="border-b border-brand-sand pb-16">
        <div className="flex items-center gap-3 text-xs tracking-[0.22em] text-brand-accent">
        <span className="h-px w-8 bg-brand-accent/60" />
        <span className="font-serif italic">Est. 2026 • KMITL</span>
        </div>

        <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.15] tracking-tight text-brand-dark sm:text-6xl">
        We make jerseys
        <br />
        worth keeping.
        </h1>

        <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-brand-dark/80 sm:text-lg">
        KWOLF / ROOM K ออกแบบเสื้อพรีออเดอร์สำหรับนักศึกษา สจล. และทุกคนที่ใส่ใจในรายละเอียด
        สวมใส่ได้จริงทั้งในสนามและในชีวิตประจำวัน
        </p>
    </ScrollReveal>

    {/* =========================================================
        2. PHILOSOPHY SECTION (สไตล์ภาพที่ 1 ส่วนล่าง)
    ========================================================= */}
    <ScrollReveal delay={100} className="border-b border-brand-sand pb-16">
        <p className="font-serif text-lg italic text-brand-accent">
        Philosophy
        </p>

        <h2 className="mt-3 font-serif text-3xl font-normal leading-[1.18] tracking-tight text-brand-dark sm:text-5xl">
        Confidently
        <br />
        understated.
        </h2>

        <div className="mt-6 max-w-xl space-y-4 text-sm font-light leading-relaxed text-brand-dark/80 sm:text-base">
        <p>
            ทุกรายละเอียดบนเสื้อถูกออกแบบอย่างตั้งใจ เราเลือกความเรียบง่ายที่ดูดีเหนือกาลเวลา
            มากกว่าลวดลายที่ฉูดฉาดเพียงชั่วคราว
        </p>
        <p>
            เราใส่ใจในทุกขั้นตอนการผลิตและงานสกรีนชื่อ-หมายเลขเฉพาะบุคคล
            เพื่อให้เสื้อแต่ละตัวเป็นของที่คุณหยิบมาใส่ได้อย่างมั่นใจ
        </p>
        </div>
    </ScrollReveal>

    {/* =========================================================
        3. CONTACT US (สไตล์ภาพที่ 2 จัดกึ่งกลางมินิมอล)
    ========================================================= */}
    <ScrollReveal delay={150} className="border-b border-brand-sand pb-16 text-center">
        <h2 className="font-serif text-3xl font-normal italic text-brand-accent sm:text-4xl">
        Contact Us
        </h2>

        <div className="mt-10 space-y-8">
        {/* Instagram */}
        <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] text-brand-dark/55 uppercase">
            INSTAGRAM
            </p>
            <a
            href={CLUB_INFO.igUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 border-b border-brand-dark/40 pb-1 font-serif text-2xl italic text-brand-dark transition-colors hover:border-brand-accent hover:text-brand-accent sm:text-3xl"
            >
            <span>{CLUB_INFO.igHandle}</span>
            <ArrowUpRight className="h-5 w-5 opacity-70" />
            </a>
        </div>

        {/* Pickup Location */}
        <div>
            <p className="text-[11px] font-semibold tracking-[0.28em] text-brand-dark/55 uppercase">
            PICKUP LOCATION • KMITL
            </p>
            <p className="mt-2 font-serif text-xl text-brand-dark sm:text-2xl">
            {CLUB_INFO.pickupLocation}
            </p>
            <p className="mt-1 text-xs font-light text-brand-dark/65">
            สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง
            </p>
        </div>
        </div>
    </ScrollReveal>

    {/* =========================================================
        4. DIRECT INQUIRY FORM (แบบฟอร์มส่งข้อความเข้า Google Sheets)
    ========================================================= */}
    <ScrollReveal delay={180} className="border-b border-brand-sand pb-16">
        <div className="mx-auto max-w-2xl">
        <div className="text-center">
            <p className="text-[11px] font-semibold tracking-[0.28em] text-brand-accent uppercase">
            DIRECT INQUIRY
            </p>
            <h3 className="mt-2 font-serif text-2xl font-normal text-brand-dark sm:text-3xl">
            ส่งข้อความถึงทีมงาน
            </h3>
            <p className="mt-2 text-xs font-light text-brand-dark/70 sm:text-sm">
            สอบถามสถานะออเดอร์ แจ้งแก้ไขไซส์/ชื่อสกรีน หรือสอบถามข้อมูลเพิ่มเติม
            </p>
        </div>

        {inquiryId ? (
            <div className="mt-8 space-y-5 border border-emerald-200 bg-emerald-50/70 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-emerald-800 uppercase">
                MESSAGE SENT • {inquiryId}
                </p>
                <h4 className="mt-1 text-lg font-bold text-brand-dark">
                ส่งข้อความเรียบร้อยแล้ว
                </h4>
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
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                <label className="block text-xs font-medium tracking-wide text-brand-dark/80">
                    ชื่อผู้ติดต่อ *
                </label>
                <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="เช่น นนท์ / สมชาย ใจดี"
                    className="mt-1.5 w-full border border-brand-sand bg-white px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/35 focus:border-brand-accent focus:outline-none"
                />
                </div>

                <div>
                <label className="block text-xs font-medium tracking-wide text-brand-dark/80">
                    ช่องทางติดต่อกลับ (IG / Line / เบอร์โทร) *
                </label>
                <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="เช่น IG: @yourname หรือ 08xxxxxxxx"
                    className="mt-1.5 w-full border border-brand-sand bg-white px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/35 focus:border-brand-accent focus:outline-none"
                />
                </div>
            </div>

            <div>
                <label className="block text-xs font-medium tracking-wide text-brand-dark/80">
                หัวข้อที่ต้องการติดต่อ *
                </label>
                <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 w-full border border-brand-sand bg-white px-3.5 py-2.5 text-sm text-brand-dark focus:border-brand-accent focus:outline-none"
                >
                {INQUIRY_TOPICS.map((t) => (
                    <option key={t} value={t}>
                    {t}
                    </option>
                ))}
                </select>
            </div>

            <div>
                <label className="block text-xs font-medium tracking-wide text-brand-dark/80">
                รายละเอียดข้อความ *
                </label>
                <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="พิมพ์รายละเอียดคำถาม หรือระบุเลข Order ID (เช่น ORD-001)..."
                className="mt-1.5 w-full border border-brand-sand bg-white px-3.5 py-2.5 text-sm text-brand-dark placeholder:text-brand-dark/35 focus:border-brand-accent focus:outline-none"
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

    {/* =========================================================
        5. FAQ & SUPPORT FOOTER (สไตล์มินิมอลเรียบง่าย)
    ========================================================= */}
    <ScrollReveal delay={200} className="space-y-12">
        <div>
        <p className="text-[11px] font-semibold tracking-[0.28em] text-brand-accent uppercase">
            FAQ
        </p>
        <h3 className="mt-2 font-serif text-2xl font-normal text-brand-dark sm:text-3xl">
            คำถามที่พบบ่อย
        </h3>

        <div className="mt-6 divide-y divide-brand-sand border-y border-brand-sand">
            {FAQ_ITEMS.map((item, idx) => (
            <div key={idx} className="py-5">
                <h4 className="text-sm font-semibold text-brand-dark sm:text-base">
                {item.q}
                </h4>
                <p className="mt-2 text-xs font-light leading-relaxed text-brand-dark/75 sm:text-sm">
                {item.a}
                </p>
            </div>
            ))}
        </div>
        </div>

        {/* ปุ่มลัดไปหน้าตรวจสอบออเดอร์ */}
        <div className="flex flex-col items-center justify-between gap-4 bg-brand-sand/30 p-6 sm:flex-row sm:px-8">
        <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-brand-accent uppercase">
            SUPPORT
            </p>
            <p className="mt-1 text-sm text-brand-dark/85">
            สั่งซื้อเรียบร้อยแล้ว? ตรวจสอบสถานะการชำระเงินและรับสินค้าได้ที่นี่
            </p>
        </div>
        <button
            type="button"
            onClick={() => onNavigate("track")}
            className="inline-flex shrink-0 items-center gap-2 border border-brand-dark bg-white px-5 py-3 text-xs font-semibold tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-dark hover:text-brand-cream cursor-pointer"
        >
            <Search className="h-3.5 w-3.5" />
            <span>Track Your Order</span>
        </button>
        </div>
    </ScrollReveal>
    </div>
);
}