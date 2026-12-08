import { useState } from "react";
import { Menu, X } from "lucide-react";
import { CLUB_INFO } from "../data/products";

const NAV_ITEMS = [
    { id: "home", label: "Home" },
    { id: "size", label: "Size & Detail" },
    { id: "order", label: "Pre-order" },
    { id: "track", label: "Tracking" },
    { id: "about", label: "About" },
];

export default function Navbar({ activePage, onNavigate }) {
const [mobileOpen, setMobileOpen] = useState(false);

const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
};

return (
    <header className="sticky top-0 z-50 border-b border-brand-sand/15 bg-brand-dark/95 text-brand-cream backdrop-blur-md">
    {/* แถบประกาศด้านบนแบบกะทัดรัด */}
    <div className="border-b border-brand-sand/15 bg-black/25 px-4 py-2 text-center text-[11px] font-light tracking-[0.14em] text-brand-sand/90">
        เปิดรับพรีออเดอร์เสื้อ ROOM K อย่างเป็นทางการ • อัปเดตข่าวสารที่{" "}
        <a
        href={CLUB_INFO.igUrl}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-brand-accent underline decoration-brand-accent/60 underline-offset-2 transition-colors hover:text-brand-cream"
        >
        {CLUB_INFO.igHandle}
        </a>
    </div>

    {/* แถบเมนูหลักความสูงพอดีจอ */}
    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2.5 sm:px-6 sm:py-3">
        {/* Brand Identity */}
        <button
        onClick={() => handleSelect("home")}
        className="group flex items-center gap-3 text-left focus:outline-none cursor-pointer"
        >
        <img
            src="/logo.png"
            alt="KWOLF Logo"
            className="h-8 w-8 object-contain opacity-95 transition-opacity group-hover:opacity-100"
        />
        <div className="h-6 w-[1px] bg-brand-sand/25" />
        <div className="flex flex-col">
            <span className="font-serif text-base font-semibold leading-none tracking-[0.24em] text-brand-cream transition-colors group-hover:text-brand-sand sm:text-lg">
            ROOM K
            </span>
            <span className="mt-1 text-[8px] font-medium tracking-[0.28em] text-brand-sand/75 uppercase">
            ENGINEERING, KMITL
            </span>
        </div>
        </button>

        {/* เมนูบน Desktop แบบ Minimalist Underline */}
        <nav className="hidden items-center gap-8 md:flex">
        {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
            <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-xs font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer ${
                isActive
                    ? "text-brand-cream"
                    : "text-brand-sand/70 hover:text-brand-cream"
                }`}
            >
                {item.label}
                <span
                className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-brand-accent transition-transform duration-300 origin-left ${
                    isActive ? "scale-x-100" : "scale-x-0"
                }`}
                />
            </button>
            );
        })}
        </nav>

        {/* ปุ่ม Hamburger บนมือถือ */}
        <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="p-1.5 text-brand-sand/85 transition-colors hover:text-brand-cream md:hidden cursor-pointer"
        aria-label="Toggle Menu"
        >
        {mobileOpen ? (
            <X className="h-5 w-5 stroke-[1.5]" />
        ) : (
            <Menu className="h-5 w-5 stroke-[1.5]" />
        )}
        </button>
    </div>

    {/* เมนู Dropdown บนมือถือ */}
    {mobileOpen && (
        <div className="border-t border-brand-sand/15 bg-brand-dark px-6 py-3.5 md:hidden">
        <nav className="flex flex-col divide-y divide-brand-sand/10">
            {NAV_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
                <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center justify-between py-2.5 text-left text-xs font-medium tracking-[0.22em] uppercase transition-colors cursor-pointer ${
                    isActive
                    ? "text-brand-accent"
                    : "text-brand-sand/80 hover:text-brand-cream"
                }`}
                >
                <span>{item.label}</span>
                {isActive && (
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-accent" />
                )}
                </button>
            );
            })}
        </nav>
        </div>
    )}
    </header>
);
}