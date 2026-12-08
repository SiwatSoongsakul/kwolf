import { useState, useEffect } from "react";
import {
ArrowRight,
ArrowUpRight,
AlertCircle,
Check,
ChevronLeft,
ChevronRight,
MapPin,
Package,
ShieldCheck,
Sparkles,
Tag,
X,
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
import ScrollReveal from "../components/ScrollReveal";

const CAMPAIGN_INFO = {
eyebrow: "LIMITED EDITION • ENGINEERING, KMITL",
title: "KWOLF JERSEY",
subtitle: "2026 OFFICIAL COLLECTION",
description:
    "เสื้อเจอร์ซีย์ประจำชมรม KWOLF คณะวิศวกรรมศาสตร์ สจล. ตัดเย็บด้วยแพทเทิร์นมาตรฐานสวมใส่สบาย พร้อมบริการสกรีนชื่อและหมายเลขประจำตัวด้านหลังฟรี เลือกได้ 3 เฉดสี ครอบคลุมไซส์ XS ถึง 10XL",
preorderNote:
    "เปิดรับพรีออเดอร์อย่างเป็นทางการ • ติดตามวันปิดรอบได้ทาง IG @kwolf_gangster",
};

const HERO_PROMO_SLIDES = [
{
    src: "/promo_1.jpeg",
    alt: "KWOLF Lookbook 01",
    position: "center 50%",
},
{
    src: "/promo_2.jpeg",
    alt: "KWOLF Lookbook 02",
    position: "center 50%",
},
{
    src: "/promo_3.jpeg",
    alt: "KWOLF Lookbook 03",
    position: "center 35%",
},
{
    src: "/promo_4.jpeg",
    alt: "KWOLF Lookbook 04",
    position: "center 50%",
},
{
    src: "/promo_5.jpeg",
    alt: "KWOLF Lookbook 05",
    position: "center 50%",
},
{
    src: "/promo_6.jpeg",
    alt: "KWOLF Lookbook 06",
    position: "center 50%",
},
];

const POPUP_IMAGES = [
{ src: "/bulk_pricing.jpg", alt: "Bulk Order Pricing Promotion" },
{ src: "/pricing_cover.jpg", alt: "KWOLF Pre-order 8-28 December 2026" },
];

export default function HomePage({ onNavigate }) {
const [promoIndex, setPromoIndex] = useState(0);
const [isPaused, setIsPaused] = useState(false);

// สถานะ Pop-up โปรโมชั่น
const [showPromoPopup, setShowPromoPopup] = useState(false);
const [popupSlide, setPopupSlide] = useState(0);

const totalSlides = HERO_PROMO_SLIDES.length;

const nextSlide = () => {
    setPromoIndex((prev) => (prev + 1) % totalSlides);
};

const prevSlide = () => {
    setPromoIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
};

useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const timer = setInterval(() => {
    setPromoIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => clearInterval(timer);
}, [totalSlides, isPaused]);

// แสดง Pop-up โปรโมชั่นอัตโนมัติเมื่อเข้าหน้าแรกครั้งแรกของ Session
useEffect(() => {
    const hasSeenPromo = sessionStorage.getItem("kwolf_seen_promo_popup");
    if (!hasSeenPromo) {
    const timer = setTimeout(() => {
        setShowPromoPopup(true);
    }, 450);
    return () => clearTimeout(timer);
    }
}, []);

const handleClosePopup = () => {
    setShowPromoPopup(false);
    sessionStorage.setItem("kwolf_seen_promo_popup", "true");
};

return (
    <div className="w-full overflow-x-hidden">
    {/* =========================================================
        0. PROMOTION POP-UP MODAL
    ========================================================= */}
    {showPromoPopup && (
        <div
        onClick={handleClosePopup}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs animate-fade-in"
        >
        <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden border border-brand-sand/30 bg-brand-cream shadow-2xl"
        >
            {/* ปุ่มกากบาทปิด Pop-up มุมขวาบน */}
            <button
            type="button"
            onClick={handleClosePopup}
            aria-label="ปิดหน้าต่างโปรโมชั่น"
            className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-brand-dark/80 text-brand-cream transition-colors hover:bg-brand-accent cursor-pointer"
            >
            <X className="h-4 w-4" />
            </button>

            {/* แท็บสลับดูรูปโปรโมชั่น 2 รูป */}
            <div className="flex border-b border-brand-sand bg-brand-dark text-[11px] font-medium tracking-[0.15em] uppercase">
            <button
                type="button"
                onClick={() => setPopupSlide(0)}
                className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${
                popupSlide === 0
                    ? "bg-brand-accent text-brand-cream"
                    : "text-brand-sand/75 hover:text-brand-cream"
                }`}
            >
                ราคาพิเศษสั่งยกแก๊ง
            </button>
            <button
                type="button"
                onClick={() => setPopupSlide(1)}
                className={`flex-1 py-2.5 text-center transition-colors cursor-pointer ${
                popupSlide === 1
                    ? "bg-brand-accent text-brand-cream"
                    : "text-brand-sand/75 hover:text-brand-cream"
                }`}
            >
                รอบพรีออเดอร์
            </button>
            </div>

            {/* รูปภาพโปรโมชั่น */}
            <div className="max-h-[65vh] overflow-y-auto bg-white">
            <img
                src={POPUP_IMAGES[popupSlide].src}
                alt={POPUP_IMAGES[popupSlide].alt}
                className="block h-auto w-full"
            />
            </div>

            {/* แถบปุ่มด้านล่าง */}
            <div className="flex items-center justify-between gap-3 border-t border-brand-sand bg-brand-cream px-4 py-3">
            <button
                type="button"
                onClick={() => {
                handleClosePopup();
                onNavigate("size");
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-dark underline underline-offset-4 hover:text-brand-accent cursor-pointer"
            >
                <Tag className="h-3.5 w-3.5 text-brand-accent" />
                <span>ดูรายละเอียดไซส์ &amp; ราคา</span>
            </button>

            <button
                type="button"
                onClick={() => {
                handleClosePopup();
                onNavigate("order");
                }}
                className="inline-flex items-center gap-2 bg-brand-dark px-5 py-2.5 text-xs font-semibold tracking-[0.15em] text-brand-cream uppercase transition-colors hover:bg-brand-accent cursor-pointer"
            >
                <span>สั่งซื้อเลย</span>
                <ArrowRight className="h-3.5 w-3.5" />
            </button>
            </div>
        </div>
        </div>
    )}

    {/* =========================================================
        1. FULL-BLEED SPLIT-SCREEN LUXURY HERO SECTION
    ========================================================= */}
    <section className="relative w-full overflow-hidden bg-brand-dark text-brand-cream">
        <div className="grid w-full grid-cols-1 lg:h-[calc(100dvh-88px)] lg:min-h-[560px] lg:grid-cols-12">
        {/* ฝั่งซ้าย (5 ส่วน): Editorial Typography พร้อม Staggered Entrance */}
        <div className="relative z-10 flex flex-col justify-center px-6 py-16 sm:px-12 lg:col-span-5 lg:py-20 lg:pl-16 xl:pl-24">
            <div className="max-w-lg space-y-8">
            <div className="space-y-4">
                <p
                style={{ animationDelay: "100ms" }}
                className="animate-editorial-up text-xs font-medium tracking-[0.28em] text-brand-accent uppercase"
                >
                {CAMPAIGN_INFO.eyebrow}
                </p>
                <h1
                style={{ animationDelay: "240ms" }}
                className="animate-editorial-up text-4xl font-bold leading-[1.15] tracking-tight text-brand-cream sm:text-6xl xl:text-7xl"
                >
                {CAMPAIGN_INFO.title}
                <span className="mt-2 block text-lg font-light tracking-[0.22em] text-brand-sand sm:text-xl">
                    {CAMPAIGN_INFO.subtitle}
                </span>
                </h1>
            </div>

            <div
                style={{ animationDelay: "380ms" }}
                className="animate-line-expand h-px w-20 bg-brand-accent"
            />

            <p
                style={{ animationDelay: "460ms" }}
                className="animate-editorial-up text-sm leading-relaxed font-light text-brand-sand/90 sm:text-base"
            >
                {CAMPAIGN_INFO.description}
            </p>

            {/* ราคา */}
            <div
                style={{ animationDelay: "580ms" }}
                className="animate-editorial-up flex flex-wrap items-baseline gap-4 pt-1"
            >
                <span className="font-luxury text-4xl font-semibold tracking-tight text-brand-cream sm:text-5xl">
                ฿{SHIRT_PRICE}
                </span>
                <span className="text-xs tracking-wider text-brand-sand/80 uppercase">
                THB / PIECE • FREE NAME &amp; NUMBER PRINT
                </span>
            </div>

            {/* ปุ่ม Action */}
            <div
                style={{ animationDelay: "700ms" }}
                className="animate-editorial-up flex flex-col gap-4 pt-2 sm:flex-row sm:items-center"
            >
                <button
                onClick={() => onNavigate("order")}
                className="group inline-flex items-center justify-center gap-3 bg-brand-accent px-8 py-4 text-sm font-medium tracking-[0.15em] text-brand-cream uppercase transition-all duration-300 hover:bg-brand-accent-hover cursor-pointer"
                >
                <span>สั่งพรีออเดอร์เลย</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </button>

                <button
                onClick={() => onNavigate("track")}
                className="inline-flex items-center justify-center gap-2 border border-brand-sand/40 px-8 py-4 text-sm font-medium tracking-[0.15em] text-brand-cream uppercase transition-all duration-300 hover:border-brand-cream hover:bg-white/5 cursor-pointer"
                >
                <span>ติดตามสถานะ</span>
                </button>
            </div>

            <p
                style={{ animationDelay: "820ms" }}
                className="animate-editorial-up pt-2 text-xs tracking-wide text-brand-sand/70"
            >
                {CAMPAIGN_INFO.preorderNote}
            </p>
            </div>
        </div>

        {/* ฝั่งขวา (7 ส่วน): Full-Bleed Lookbook Carousel พร้อม Slow Zoom */}
        <div
            className="group relative h-[460px] w-full overflow-hidden sm:h-[560px] lg:col-span-7 lg:h-full"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {HERO_PROMO_SLIDES.map((slide, idx) => {
            const isActive = idx === promoIndex;
            return (
                <img
                key={idx}
                src={slide.src}
                alt={slide.alt}
                style={{
                    objectPosition: slide.position || "center top",
                }}
                className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ease-out ${
                    isActive
                    ? "z-0 scale-105 opacity-100 duration-[5500ms]"
                    : "pointer-events-none scale-100 opacity-0 duration-1000"
                }`}
                />
            );
            })}

            {/* ไล่เฉดสี */}
            <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-36 bg-gradient-to-r from-brand-dark via-brand-dark/65 to-transparent lg:block" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-brand-dark to-transparent lg:hidden" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            {/* ปุ่มลูกศรซ้าย - ขวา */}
            {totalSlides > 1 && (
            <>
                <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous promo image"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/25 p-2.5 text-brand-cream/85 opacity-80 backdrop-blur-xs transition-all duration-300 hover:scale-110 hover:bg-black/50 hover:text-white hover:opacity-100 cursor-pointer lg:left-16"
                >
                <ChevronLeft className="h-5 w-5 stroke-[1.75]" />
                </button>
                <button
                type="button"
                onClick={nextSlide}
                aria-label="Next promo image"
                className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-black/25 p-2.5 text-brand-cream/85 opacity-80 backdrop-blur-xs transition-all duration-300 hover:scale-110 hover:bg-black/50 hover:text-white hover:opacity-100 cursor-pointer"
                >
                <ChevronRight className="h-5 w-5 stroke-[1.75]" />
                </button>
            </>
            )}

            {/* แถบขีดบอกตำแหน่งสไลด์ + ตัวเลขลำดับด้านล่างขวา */}
            <div className="absolute inset-x-6 bottom-6 flex items-center justify-between lg:left-16 lg:right-10">
            {totalSlides > 1 ? (
                <div className="flex items-center gap-2">
                {HERO_PROMO_SLIDES.map((_, idx) => {
                    const active = idx === promoIndex;
                    return (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => setPromoIndex(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-1 transition-all duration-500 cursor-pointer ${
                        active
                            ? "w-10 bg-brand-accent"
                            : "w-5 bg-brand-cream/40 hover:bg-brand-cream/80"
                        }`}
                    />
                    );
                })}
                </div>
            ) : (
                <div />
            )}

            <span className="font-mono text-xs tracking-[0.2em] text-brand-cream/90">
                {String(promoIndex + 1).padStart(2, "0")} /{" "}
                {String(totalSlides).padStart(2, "0")}
            </span>
            </div>
        </div>
        </div>
    </section>

    {/* =========================================================
        2. EDITORIAL HIGHLIGHTS STRIP
    ========================================================= */}
    <section className="w-full border-b border-brand-sand bg-brand-cream">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-brand-sand md:grid-cols-3 md:divide-x md:divide-y-0">
        <ScrollReveal delay={0} className="px-6 py-10 sm:px-10">
            <div className="flex items-center gap-2.5 text-brand-accent">
            <Sparkles className="h-4 w-4" />
            <span className="text-[11px] font-semibold tracking-[0.25em] uppercase">
                01 • CUSTOMIZATION
            </span>
            </div>
            <h2 className="mt-3 text-lg font-semibold text-brand-dark">
            สกรีนชื่อ &amp; หมายเลขฟรี
            </h2>
            <p className="mt-2 text-sm leading-relaxed font-light text-brand-dark/80">
            กำหนดชื่อด้านหลัง (แนะนำ 8–10 ตัวอักษร) และตัวเลขสูงสุด 3 หลักได้ตามต้องการโดยไม่มีค่าใช้จ่ายเพิ่มเติม
            </p>
        </ScrollReveal>

        <ScrollReveal delay={150} className="px-6 py-10 sm:px-10">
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
        </ScrollReveal>

        <ScrollReveal delay={300} className="px-6 py-10 sm:px-10">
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
        </ScrollReveal>
        </div>
    </section>

    {/* =========================================================
        3. THE COLLECTION — 3 COLORWAYS
    ========================================================= */}
    <section className="w-full py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <ScrollReveal>
            <div className="flex flex-col justify-between gap-4 border-b border-brand-sand pb-6 sm:flex-row sm:items-end">
            <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                THE COLORWAYS
                </p>
                <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-brand-dark sm:text-4xl">
                ทั้ง 3 เฉดสีในคอลเลกชัน
                </h2>
            </div>

            <button
                onClick={() => onNavigate("order")}
                className="group inline-flex items-center gap-1.5 self-start text-xs font-semibold tracking-[0.2em] text-brand-dark uppercase transition-colors hover:text-brand-accent cursor-pointer sm:self-auto"
            >
                <span>สั่งซื้อทั้งหมด</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {SHIRT_STYLES.map((style, index) => (
            <ScrollReveal key={style.id} delay={index * 160}>
                <div className="group flex flex-col">
                <div className="relative w-full overflow-hidden bg-brand-sand/25">
                    <img
                    src={style.images[0]}
                    alt={style.name}
                    className="block h-auto w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* ป้ายลำดับ 01, 02, 03 มุมซ้ายบน */}
                    <span className="absolute left-4 top-4 bg-brand-dark/85 px-3 py-1 text-[10px] font-medium tracking-[0.25em] text-brand-cream uppercase backdrop-blur-xs">
                    0{index + 1}
                    </span>
                </div>

                <div className="mt-5 flex items-start justify-between gap-4 border-b border-brand-sand pb-5 transition-colors duration-500 group-hover:border-brand-accent">
                    <div>
                    <div className="flex items-center gap-2">
                        <span
                        className="h-3 w-3 rounded-full border border-brand-dark/30 transition-transform duration-300 group-hover:scale-110"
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
                    className="border border-brand-dark px-4 py-2 text-xs font-medium tracking-[0.15em] text-brand-dark uppercase transition-all duration-300 hover:bg-brand-dark hover:text-brand-cream cursor-pointer"
                    >
                    เลือกสีนี้
                    </button>
                </div>
                </div>
            </ScrollReveal>
            ))}
        </div>
        </div>
    </section>

    {/* =========================================================
        4. SIZE GUIDE & SPECIFICATIONS
    ========================================================= */}
    <section className="w-full border-t border-brand-sand bg-brand-sand/30 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* ตารางไซส์ */}
            <ScrollReveal delay={0} className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                MEASUREMENTS &amp; PRICING
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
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
                    <th className="py-3.5 pl-4 text-right font-semibold">
                        ราคา / ตัว
                    </th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-brand-dark/10">
                    {SHIRT_SIZES.map((s) => (
                    <tr
                        key={s.label}
                        className="transition-colors duration-200 hover:bg-brand-cream/80"
                    >
                        <td className="py-3 pr-4 font-bold text-brand-dark">
                        {s.label}
                        </td>
                        <td className="px-4 py-3 text-brand-dark/85">{s.chest}</td>
                        <td className="px-4 py-3 text-brand-dark/85">
                        {s.length}
                        </td>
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
            </ScrollReveal>

            {/* ข้อกำหนดและนโยบายการสั่งซื้อ */}
            <ScrollReveal
            delay={180}
            className="flex flex-col justify-between lg:col-span-5"
            >
            <div className="space-y-8">
                <div>
                <p className="text-xs font-semibold tracking-[0.25em] text-brand-accent uppercase">
                    ORDER GUIDELINES
                </p>
                <h2 className="mt-2.5 text-2xl font-bold tracking-tight text-brand-dark sm:text-3xl">
                    เงื่อนไขการสกรีน &amp; การรับสินค้า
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
                className="group flex w-full items-center justify-center gap-3 bg-brand-dark py-4 text-sm font-medium tracking-[0.2em] text-brand-cream uppercase transition-colors duration-300 hover:bg-brand-accent cursor-pointer"
                >
                <span>ดำเนินการสั่งพรีออเดอร์</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </button>
            </div>
            </ScrollReveal>
        </div>
        </div>
    </section>
    </div>
);
}