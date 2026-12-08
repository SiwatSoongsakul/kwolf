import { ArrowRight, Ruler, Sparkles, AlertCircle } from "lucide-react";
import {
SHIRT_PRICE,
SHIPPING_FEE,
SIZE_CHART_NOTE,
CUSTOMIZATION_CONFIG,
CLUB_INFO,
} from "../data/products";
import ScrollReveal from "../components/ScrollReveal";

const GUIDE_IMAGES = [
{
    src: "/size_guide.jpg",
    alt: "KWOLF Size Guide (XS - 10XL)",
    step: "01 • SIZE CHART",
    title: "ตารางขนาดเสื้อ (หน่วยนิ้ว)",
    caption:
    "ไซส์ XS–2XL ราคา 359 บาท | 3XL–5XL +20 บาท | 6XL–10XL +50 บาท",
},
{
    src: "/personal_detail.jpg",
    alt: "Make It Personal — Name & Number Placement",
    step: "02 • PLACEMENT & RULES",
    title: "ตำแหน่งและเงื่อนไขการสกรีน",
    caption:
    "ชื่อสกรีนแนะนำไม่เกิน 10 ตัวอักษร และหมายเลขสูงสุด 3 หลัก (000–999) เว้นว่างได้",
},
{
    src: "/custom_guide.jpg",
    alt: "Customization Guide — Lettering & Number Style",
    step: "03 • TYPOGRAPHY",
    title: "รูปแบบฟอนต์ตัวอักษรและตัวเลข",
    caption:
    "ฟอนต์มาตรฐานสำหรับสกรีนด้านหลังเสื้อ (A–Z, a–z และตัวเลข 0–9)",
},
];

export default function SizeDetailPage({ onNavigate }) {
return (
    <div className="mx-auto max-w-5xl space-y-16 pb-24 pt-4">
    {/* =========================================================
        1. EDITORIAL HEADER
    ========================================================= */}
    <ScrollReveal className="border-b border-brand-sand pb-10">
        <div className="flex items-center gap-3 text-xs tracking-[0.25em] text-brand-accent uppercase">
        <span className="h-px w-8 bg-brand-accent/60" />
        <span>SPECIFICATIONS • KWOLF KMITL</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-serif text-4xl font-normal tracking-tight text-brand-dark sm:text-5xl">
            Size &amp; Detail Guide
        </h1>
        <p className="max-w-md text-sm font-light leading-relaxed text-brand-dark/80">
            รายละเอียดขนาดรอบอก ความยาวเสื้อ ตำแหน่งการวางชื่อ–หมายเลข
            และรูปแบบฟอนต์สกรีนประจำคอลเลกชัน
        </p>
        </div>
    </ScrollReveal>

    {/* =========================================================
        2. VISUAL GUIDES (แสดงรูปทั้ง 3 ใบแบบคมชัดไม่โดนครอป)
    ========================================================= */}
    <div className="space-y-16">
        {GUIDE_IMAGES.map((item, idx) => (
        <ScrollReveal key={idx} delay={idx * 100}>
            <div className="grid grid-cols-1 items-center gap-8 border-b border-brand-sand pb-16 lg:grid-cols-12 lg:gap-12">
            {/* รูปภาพกราฟิก (สัดส่วนเต็มใบ ไม่โดนตัดขอบ) */}
            <div
                className={`lg:col-span-7 ${
                idx % 2 === 1 ? "lg:order-2" : ""
                }`}
            >
                <div className="overflow-hidden border border-brand-sand bg-white shadow-xs">
                <img
                    src={item.src}
                    alt={item.alt}
                    className="block h-auto w-full"
                />
                </div>
            </div>

            {/* คำอธิบายประกอบ */}
            <div
                className={`space-y-4 lg:col-span-5 ${
                idx % 2 === 1 ? "lg:order-1" : ""
                }`}
            >
                <span className="text-[11px] font-semibold tracking-[0.25em] text-brand-accent uppercase">
                {item.step}
                </span>
                <h2 className="font-serif text-2xl font-normal text-brand-dark sm:text-3xl">
                {item.title}
                </h2>
                <p className="text-sm font-light leading-relaxed text-brand-dark/80">
                {item.caption}
                </p>

                {idx === 0 && (
                <p className="pt-1 text-xs font-medium text-brand-accent">
                    {SIZE_CHART_NOTE}
                </p>
                )}

                {idx === 1 && CUSTOMIZATION_CONFIG.fontDisclaimer && (
                <div className="mt-2 flex items-start gap-2.5 border-l-2 border-brand-accent bg-brand-cream p-3.5 text-xs leading-relaxed text-brand-dark/90">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                    <p>{CUSTOMIZATION_CONFIG.fontDisclaimer}</p>
                </div>
                )}
            </div>
            </div>
        </ScrollReveal>
        ))}
    </div>

    {/* =========================================================
        3. SUMMARY & CTA TO PRE-ORDER
    ========================================================= */}
    <ScrollReveal className="border border-brand-sand bg-brand-cream/60 p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-brand-accent uppercase">
            <Ruler className="h-4 w-4" />
            <span>READY TO ORDER</span>
            </div>
            <h3 className="font-serif text-2xl text-brand-dark sm:text-3xl">
            เลือกไซส์และชื่อสกรีนได้แล้วใช่ไหม?
            </h3>
            <p className="text-xs font-light text-brand-dark/75 sm:text-sm">
            ราคาเริ่มต้น ฿{SHIRT_PRICE} (สกรีนชื่อ–เบอร์ฟรี) • นัดรับที่{" "}
            {CLUB_INFO.pickupLocation} ฟรี หรือจัดส่งพัสดุ +฿{SHIPPING_FEE}
            </p>
        </div>

        <button
            type="button"
            onClick={() => onNavigate("order")}
            className="group inline-flex shrink-0 items-center justify-center gap-3 bg-brand-dark px-8 py-4 text-xs font-semibold tracking-[0.18em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
        >
            <Sparkles className="h-4 w-4 text-brand-accent transition-colors group-hover:text-brand-cream" />
            <span>ไปหน้าสั่งพรีออเดอร์</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
        </div>
    </ScrollReveal>
    </div>
);
}