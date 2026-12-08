import { ArrowRight, Ruler, Sparkles, AlertCircle, Tag } from "lucide-react";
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
    "ไซส์ XS–2XL ราคาเริ่มต้น 359 บาท | 3XL–5XL +20 บาท | 6XL–10XL +50 บาท",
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

const BULK_TIERS = [
{ qty: "1 – 2 ตัว", price: "฿359 / ตัว", discount: "ราคาปกติ" },
{ qty: "3 – 4 ตัว", price: "฿340 / ตัว", discount: "ประหยัด ฿19 / ตัว" },
{ qty: "5 – 9 ตัว", price: "฿335 / ตัว", discount: "ประหยัด ฿24 / ตัว" },
{ qty: "10 ตัวขึ้นไป", price: "฿325 / ตัว", discount: "ประหยัด ฿34 / ตัว" },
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
        <span>SPECIFICATIONS &amp; PROMOTION • KWOLF KMITL</span>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <h1 className="font-serif text-4xl font-normal tracking-tight text-brand-dark sm:text-5xl">
            Size, Detail &amp; Pricing
        </h1>
        <p className="max-w-md text-sm font-light leading-relaxed text-brand-dark/80">
            โปรโมชั่นสั่งซื้อแบบกลุ่ม ตารางขนาดรอบอก ความยาวเสื้อ
            ตำแหน่งการวางชื่อ–หมายเลข และรูปแบบฟอนต์สกรีนประจำคอลเลกชัน
        </p>
        </div>
    </ScrollReveal>

    {/* =========================================================
        2. BULK ORDER PRICING PROMOTION SECTION
    ========================================================= */}
    <ScrollReveal>
        <div className="border border-brand-sand bg-brand-cream/50 p-6 sm:p-10">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
            <Tag className="h-4 w-4" />
            <span>SPECIAL OFFER • PRE-ORDER 8–28 DECEMBER 2026</span>
        </div>
        <h2 className="mt-2.5 font-serif text-2xl font-normal text-brand-dark sm:text-3xl">
            โปรโมชั่นราคาพิเศษเมื่อสั่งหลายตัว (Bulk Order Pricing)
        </h2>
        <p className="mt-2 text-sm font-light text-brand-dark/80">
            รวมออเดอร์กับเพื่อน คละสี คละไซส์ และคละชื่อ–เบอร์สกรีนได้ทั้งหมดในคำสั่งซื้อเดียวกัน
        </p>

        {/* รูปกราฟิกโปรโมชั่น 2 ใบคู่กัน */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="overflow-hidden border border-brand-sand bg-white shadow-xs">
            <img
                src="/pricing_cover.jpg"
                alt="KWOLF Pricing Pre-order 8-28 December 2026"
                className="block h-auto w-full"
            />
            </div>
            <div className="overflow-hidden border border-brand-sand bg-white shadow-xs">
            <img
                src="/bulk_pricing.jpg"
                alt="Bulk Order Pricing 1 for 359, 3 for 340, 5 for 335, 10 for 325"
                className="block h-auto w-full"
            />
            </div>
        </div>

        {/* ตารางสรุปเรตราคา */}
        <div className="mt-8 overflow-x-auto border-t-2 border-brand-dark">
            <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-brand-dark/20 text-xs tracking-[0.15em] text-brand-dark/70 uppercase">
                <th className="py-3 pr-4 font-semibold">จำนวนที่สั่งต่อออเดอร์</th>
                <th className="px-4 py-3 font-semibold">ราคาต่อตัว</th>
                <th className="py-3 pl-4 text-right font-semibold">ความคุ้มค่า</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-brand-dark/10">
                {BULK_TIERS.map((tier) => (
                <tr key={tier.qty} className="hover:bg-white/60">
                    <td className="py-3 pr-4 font-semibold text-brand-dark">
                    {tier.qty}
                    </td>
                    <td className="px-4 py-3 font-bold text-brand-accent">
                    {tier.price}
                    </td>
                    <td className="py-3 pl-4 text-right text-xs font-medium text-brand-dark/75">
                    {tier.discount}
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        <p className="mt-3 text-xs font-light text-brand-dark/70">
            * หมายเหตุ: ไซส์พิเศษมีค่าบวกเพิ่มตามปกติ (3XL–5XL +฿20/ตัว, 6XL–10XL +฿50/ตัว)
        </p>
        </div>
    </ScrollReveal>

    {/* =========================================================
        3. VISUAL GUIDES (แสดงรูปทั้ง 3 ใบแบบคมชัดไม่โดนครอป)
    ========================================================= */}
    <div className="space-y-16">
        {GUIDE_IMAGES.map((item, idx) => (
        <ScrollReveal key={idx} delay={idx * 100}>
            <div className="grid grid-cols-1 items-center gap-8 border-b border-brand-sand pb-16 lg:grid-cols-12 lg:gap-12">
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
        4. SUMMARY & CTA TO PRE-ORDER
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
            ราคาเริ่มต้น ฿{SHIRT_PRICE} (สั่ง 3 ตัวขึ้นไปลดสูงสุดเหลือ ฿325/ตัว) • นัดรับที่{" "}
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