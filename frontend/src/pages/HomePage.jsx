import { useState } from "react";
import {
ArrowRight,
ArrowUpRight,
AlertCircle,
Check,
MapPin,
Package,
ShieldCheck,
Sparkles,
} from "lucide-react";
import {
SHIRT_PRICE,
SHIPPING_FEE,
SHIRT_STYLES,
SHIRT_SIZES,
SIZE_CHART_NOTE,
CUSTOMIZATION_CONFIG,
CLUB_INFO,
} from "../data/products";

const CAMPAIGN_INFO = {
eyebrow: "LIMITED EDITION • ENGINEERING, KMITL",
title: "KWOLF JERSEY",
subtitle: "2026 OFFICIAL COLLECTION",
description:
    "เสื้อเจอร์ซีย์ประจำ ROOM K คณะวิศวกรรมศาสตร์ สจล. ตัดเย็บด้วยแพทเทิร์นมาตรฐานสวมใส่สบาย พร้อมบริการสกรีนชื่อและหมายเลขประจำตัวด้านหลังฟรี เลือกได้ 3 เฉดสี ครอบคลุมไซส์ XS ถึง 10XL",
preorderNote: "เปิดรับพรีออเดอร์อย่างเป็นทางการ • ติดตามวันปิดรอบได้ทาง IG @kwolf_gangster",
};

export default function HomePage({ onNavigate }) {
const [selectedStyleId, setSelectedStyleId] = useState(SHIRT_STYLES[0].id);
const [imageSide, setImageSide] = useState(0); // 0 = ด้านหน้า, 1 = ด้านหลัง

const currentStyle =
    SHIRT_STYLES.find((s) => s.id === selectedStyleId) || SHIRT_STYLES[0];

const handleStyleChange = (styleId) => {
    setSelectedStyleId(styleId);
    setImageSide(0);
};

return (
    <div className="w-full overflow-x-hidden">
    {/* =========================================================
        1. FULL-BLEED LUXURY HERO SECTION
    ========================================================= */}
    <section className="relative w-full bg-brand-dark text-brand-cream">
        <div className="mx-auto grid min-h-[82vh] max-w-7xl grid-cols-1 items-center gap-12 px-6 py-14 sm:px-10 lg:grid-cols-12 lg:py-20">
        {/* ฝั่งซ้าย: Editorial Typography */}
        <div className="space-y-8 lg:col-span-6">
            <div className="space-y-4">
            <p className="text-xs font-medium tracking-[0.28em] text-brand-accent uppercase">
                {CAMPAIGN_INFO.eyebrow}
            </p>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-brand-cream sm:text-6xl lg:text-7xl">
                {CAMPAIGN_INFO.title}
                <span className="mt-2 block text-xl font-light tracking-[0.22em] text-brand-sand sm:text-2xl">
                {CAMPAIGN_INFO.subtitle}
                </span>
            </h1>
            </div>

            <div className="h-px w-20 bg-brand-accent" />

            <p className="max-w-xl text-sm leading-relaxed font-light text-brand-sand/90 sm:text-base">
            {CAMPAIGN_INFO.description}
            </p>

            {/* ราคาแบบมินิมอลหรูหรา */}
            <div className="flex flex-wrap items-baseline gap-4 pt-1">
            <span className="text-4xl font-semibold tracking-tight text-brand-cream sm:text-5xl">
                ฿{SHIRT_PRICE}
            </span>
            <span className="text-xs tracking-wider text-brand-sand/80 uppercase">
                THB / PIECE • FREE NAME & NUMBER PRINT
            </span>
            </div>

            {/* ปุ่ม Action */}
            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center">
            <button
                onClick={() => onNavigate("order")}
                className="group inline-flex items-center justify-center gap-3 bg-brand-accent px-8 py-4 text-sm font-medium tracking-[0.15em] text-brand-cream uppercase transition-all hover:bg-brand-accent-hover cursor-pointer"
            >
                <span>สั่งพรีออเดอร์เลย</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
                onClick={() => onNavigate("track")}
                className="inline-flex items-center justify-center gap-2 border border-brand-sand/40 px-8 py-4 text-sm font-medium tracking-[0.15em] text-brand-cream uppercase transition-colors hover:border-brand-cream hover:bg-white/5 cursor-pointer"
            >
                <span>ติดตามสถานะ</span>
            </button>
            </div>

            <p className="pt-2 text-xs tracking-wide text-brand-sand/70">
            {CAMPAIGN_INFO.preorderNote}
            </p>
        </div>

        {/* ฝั่งขวา: Lookbook Showcase แบบไร้กรอบหนา */}
        <div className="lg:col-span-6">
            <div className="mx-auto max-w-lg space-y-5">
            <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-cream/5">
                <img
                src={currentStyle.images[imageSide] || currentStyle.images[0]}
                alt={currentStyle.name}
                className="h-full w-full object-cover transition-all duration-500"
                />

                {/* ปุ่มสลับมุมมอง Front / Back มุมขวาล่าง */}
                {currentStyle.images.length > 1 && (
                <div className="absolute bottom-4 right-4 flex border border-brand-sand/30 bg-brand-dark/90 backdrop-blur-xs">
                    <button
                    onClick={() => setImageSide(0)}
                    className={`px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                        imageSide === 0
                        ? "bg-brand-accent text-brand-cream"
                        : "text-brand-sand hover:text-brand-cream"
                    }`}
                    >
                    FRONT
                    </button>
                    <button
                    onClick={() => setImageSide(1)}
                    className={`px-4 py-2 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                        imageSide === 1
                        ? "bg-brand-accent text-brand-cream"
                        : "text-brand-sand hover:text-brand-cream"
                    }`}
                    >
                    BACK
                    </button>
                </div>
                )}
            </div>

            {/* แถบเลือกสีสไตล์ Boutique */}
            <div className="flex items-center justify-between border-b border-brand-sand/20 pb-4">
                <div>
                <span className="block text-[10px] tracking-[0.25em] text-brand-sand/70 uppercase">
                    SELECTED COLORWAY
                </span>
                <span className="mt-0.5 block text-sm font-medium tracking-wide text-brand-cream">
                    {currentStyle.name}
                </span>
                </div>

                <div className="flex items-center gap-3">
                {SHIRT_STYLES.map((style) => {
                    const active = style.id === selectedStyleId;
                    return (
                    <button
                        key={style.id}
                        onClick={() => handleStyleChange(style.id)}
                        title={style.shortName}
                        className={`h-7 w-7 rounded-full transition-all cursor-pointer ${
                        active
                            ? "scale-110 ring-2 ring-brand-accent ring-offset-2 ring-offset-brand-dark"
                            : "opacity-75 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: style.colorHex }}
                    />
                    );
                })}
                </div>
            </div>
            </div>
        </div>
        </div>
    </section>

    {/* =========================================================
        2. EDITORIAL HIGHLIGHTS STRIP (เส้นแบ่งบางหรู เต็มความกว้าง)
    ========================================================= */}
    <section className="w-full border-b border-brand-sand bg-brand-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-brand-sand md:grid-cols-3 md:divide-x md:divide-y-0">
        <div className="px-6 py-10 sm:px-10">
            <div className="flex items-center gap-2.5 text-brand-accent">
            <Sparkles className="h-4 w-4" />
            <span className="text-[11px] font-semibold tracking-[0.25em] uppercase">
                01 • CUSTOMIZATION
            </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-brand-dark">
            สกรีนชื่อ & หมายเลขฟรี
            </h2>
            <p className="mt-2 text-sm leading-relaxed font-light text-brand-dark/80">
            กำหนดชื่อด้านหลัง (แนะนำ 8–10 ตัวอักษร) และตัวเลขสูงสุด 3 หลักได้ตามต้องการโดยไม่มีค่าใช้จ่ายเพิ่มเติม
            </p>
        </div>

        <div className="px-6 py-10 sm:px-10">
            <div className="flex items-center gap-2.5 text-brand-accent">
            <ShieldCheck className="h-4 w-4" />
            <span className="text-[11px] font-semibold tracking-[0.25em] uppercase">
                02 • INSTANT VERIFICATION
            </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-brand-dark">
            ตรวจสอบสลิปอัตโนมัติ
            </h2>
            <p className="mt-2 text-sm leading-relaxed font-light text-brand-dark/80">
            ชำระเงินผ่าน QR พร้อมเพย์ ระบบสแกนยืนยันยอดโอนทันที พร้อมออกใบเสร็จ E-Receipt สำหรับใช้อ้างอิง
            </p>
        </div>

        <div className="px-6 py-10 sm:px-10">
            <div className="flex items-center gap-2.5 text-brand-accent">
            <Package className="h-4 w-4" />
            <span className="text-[11px] font-semibold tracking-[0.25em] uppercase">
                03 • FLEXIBLE DELIVERY
            </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-brand-dark">
            นัดรับ สจล. หรือจัดส่งพัสดุ
            </h2>
            <p className="mt-2 text-sm leading-relaxed font-light text-brand-dark/80">
            เลือกรับฟรีได้ที่ {CLUB_INFO.pickupLocation} หรือจัดส่งพัสดุถึงหน้าบ้านเหมาจ่าย {SHIPPING_FEE} บาทต่อออเดอร์
            </p>
        </div>
        </div>
    </section>

    {/* =========================================================
        3. THE COLLECTION — 3 COLORWAYS (Lookbook Grid เต็มความกว้าง)
    ========================================================= */}
    <section className="w-full py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-4 border-b border-brand-sand pb-6 sm:flex-row sm:items-end">
            <div>
            <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                THE COLORWAYS
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
                ทั้ง 3 เฉดสีในคอลเลกชัน
            </h2>
            </div>

            <button
            onClick={() => onNavigate("order")}
            className="group inline-flex items-center gap-1.5 self-start text-xs font-semibold tracking-[0.2em] text-brand-dark uppercase transition-colors hover:text-brand-accent cursor-pointer sm:self-auto"
            >
            <span>สั่งซื้อทั้งหมด</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {SHIRT_STYLES.map((style, index) => (
            <div key={style.id} className="group flex flex-col">
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-sand/30">
                <img
                    src={style.images[0]}
                    alt={style.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute left-4 top-4 bg-brand-dark/85 px-3 py-1 text-[10px] font-medium tracking-[0.25em] text-brand-cream uppercase">
                    0{index + 1}
                </span>
                </div>

                <div className="mt-5 flex items-start justify-between gap-4 border-b border-brand-sand pb-5">
                <div>
                    <div className="flex items-center gap-2">
                    <span
                        className="h-3 w-3 rounded-full border border-brand-dark/30"
                        style={{ backgroundColor: style.colorHex }}
                    />
                    <h3 className="text-base font-semibold text-brand-dark">
                        {style.name}
                    </h3>
                    </div>
                    <p className="mt-1 text-sm font-medium text-brand-accent">
                    ฿{style.price} THB
                    </p>
                </div>

                <button
                    onClick={() => onNavigate("order")}
                    className="border border-brand-dark px-4 py-2 text-xs font-medium tracking-[0.15em] text-brand-dark uppercase transition-colors hover:bg-brand-dark hover:text-brand-cream cursor-pointer"
                >
                    เลือกสีนี้
                </button>
                </div>
            </div>
            ))}
        </div>
        </div>
    </section>

    {/* =========================================================
        4. SIZE GUIDE & SPECIFICATIONS (พื้นหลัง Warm Sand เต็มจอ)
    ========================================================= */}
    <section className="w-full border-t border-brand-sand bg-brand-sand/30 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* ตารางไซส์แบบ Clean Editorial Table */}
            <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                MEASUREMENTS & PRICING
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
                ตารางขนาดเสื้อ (XS – 10XL)
            </h2>
            <p className="mt-2 text-sm font-light text-brand-dark/75">
                แพทเทิร์นมาตรฐานผู้ใหญ่ (หน่วยวัดเป็นนิ้ว)
            </p>

            <div className="mt-6 overflow-x-auto border-t-2 border-brand-dark">
                <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-brand-dark/20 text-xs tracking-[0.15em] text-brand-dark/70 uppercase">
                    <th className="py-3.5 pr-4 font-semibold">SIZE</th>
                    <th className="px-4 py-3.5 font-semibold">รอบอก (CHEST)</th>
                    <th className="px-4 py-3.5 font-semibold">ความยาว (LENGTH)</th>
                    <th className="py-3.5 pl-4 text-right font-semibold">ราคา / ตัว</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark/10">
                    {SHIRT_SIZES.map((s) => (
                    <tr
                        key={s.label}
                        className="transition-colors hover:bg-brand-cream/80"
                    >
                        <td className="py-3 pr-4 font-bold text-brand-dark">
                        {s.label}
                        </td>
                        <td className="px-4 py-3 text-brand-dark/85">{s.chest}</td>
                        <td className="px-4 py-3 text-brand-dark/85">{s.length}</td>
                        <td className="py-3 pl-4 text-right font-medium">
                        {s.extraPrice === 0 ? (
                            <span className="text-brand-dark">฿{SHIRT_PRICE}</span>
                        ) : (
                            <span className="font-semibold text-brand-accent">
                            ฿{SHIRT_PRICE + s.extraPrice}{" "}
                            <span className="text-xs font-normal text-brand-dark/70">
                                (+฿{s.extraPrice})
                            </span>
                            </span>
                        )}
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            <p className="mt-4 text-xs font-medium tracking-wide text-brand-accent">
                {SIZE_CHART_NOTE}
            </p>
            </div>

            {/* ข้อกำหนดและนโยบายการสั่งซื้อ */}
            <div className="flex flex-col justify-between lg:col-span-5">
            <div className="space-y-8">
                <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                    ORDER GUIDELINES
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
                    เงื่อนไขการสกรีน & การรับสินค้า
                </h2>
                </div>

                <div className="space-y-6 border-t border-brand-dark/20 pt-6 text-sm leading-relaxed text-brand-dark/85">
                <div className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-brand-dark">
                    <Check className="h-4 w-4 text-brand-accent" />
                    การสกรีนชื่อและหมายเลขด้านหลัง
                    </h3>
                    <p className="pl-6 font-light">
                    {CUSTOMIZATION_CONFIG.helperText}
                    </p>
                </div>

                {CUSTOMIZATION_CONFIG.fontDisclaimer && (
                    <div className="border-l-2 border-brand-accent bg-brand-cream/90 p-4">
                    <div className="flex items-start gap-2.5">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" />
                        <p className="text-xs leading-relaxed text-brand-dark">
                        {CUSTOMIZATION_CONFIG.fontDisclaimer}
                        </p>
                    </div>
                    </div>
                )}

                <div className="space-y-2">
                    <h3 className="flex items-center gap-2 font-semibold text-brand-dark">
                    <MapPin className="h-4 w-4 text-brand-accent" />
                    ช่องทางการรับสินค้า
                    </h3>
                    <ul className="space-y-1.5 pl-6 font-light">
                    <li>
                        <strong className="font-medium text-brand-dark">
                        นัดรับที่ KMITL (ฟรี):
                        </strong>{" "}
                        {CLUB_INFO.pickupLocation}
                    </li>
                    <li>
                        <strong className="font-medium text-brand-dark">
                        จัดส่งพัสดุ (+{SHIPPING_FEE} บาท):
                        </strong>{" "}
                        ค่าบริการเหมาจ่ายต่อคำสั่งซื้อ ไม่จำกัดจำนวนตัว
                    </li>
                    </ul>
                </div>
                </div>
            </div>

            <div className="pt-10">
                <button
                onClick={() => onNavigate("order")}
                className="group flex w-full items-center justify-center gap-3 bg-brand-dark py-4 text-sm font-medium tracking-[0.2em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
                >
                <span>ดำเนินการสั่งพรีออเดอร์</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
            </div>
            </div>
        </div>
        </div>
    </section>
    </div>
);
}