import { useState } from "react";
import { Menu, X, ShoppingBag, Search, Home, Info } from "lucide-react";
import { CLUB_INFO } from "../data/products";

const NAV_ITEMS = [
{ id: "home", label: "Home", icon: Home },
{ id: "order", label: "Pre-order", icon: ShoppingBag },
{ id: "track", label: "Tracking", icon: Search },
{ id: "about", label: "About", icon: Info },
];

export default function Navbar({ activePage, onNavigate }) {
const [mobileOpen, setMobileOpen] = useState(false);

const handleSelect = (pageId) => {
    onNavigate(pageId);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
};

return (
    <header className="sticky top-0 z-50 bg-brand-dark text-brand-cream shadow-md">
    {/* แถบประกาศด้านบน สีน้ำตาลอิฐ (#B17457) */}
    <div className="bg-brand-accent px-4 py-1.5 text-center text-xs font-medium tracking-wide text-brand-cream sm:text-sm">
        เปิดรับพรีออเดอร์เสื้อ ROOM K อย่างเป็นทางการ • อัปเดตข่าวสารที่{" "}
        <a
        href={CLUB_INFO.igUrl}
        target="_blank"
        rel="noreferrer"
        className="underline font-semibold hover:text-brand-sand transition-colors"
        >
        {CLUB_INFO.igHandle}
        </a>
    </div>

    {/* แถบเมนูหลัก สีเทาเข้ม (#4A4947) */}
    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <button
        onClick={() => handleSelect("home")}
        className="flex items-center gap-3 text-left focus:outline-none cursor-pointer group"
        >
        <img
            src="/logo.png"
            alt="KWOLF Logo"
            className="h-10 w-10 object-contain"
        />
        <div className="flex flex-col">
            <span className="text-lg font-bold leading-none tracking-wider text-brand-cream group-hover:text-brand-sand transition-colors">
            ROOM K
            </span>
            <span className="mt-1 text-[11px] font-medium tracking-[0.2em] text-brand-sand">
            ENGINEERING, KMITL
            </span>
        </div>
        </button>

        {/* เมนูบน Desktop */}
        <nav className="hidden md:flex items-center gap-1.5">
        {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
            <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                isActive
                    ? "bg-brand-accent text-brand-cream shadow-sm"
                    : "text-brand-sand hover:bg-white/10 hover:text-brand-cream"
                }`}
            >
                <Icon className="h-4 w-4" />
                {item.label}
            </button>
            );
        })}
        </nav>

        {/* ปุ่ม Hamburger บนมือถือ */}
        <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="rounded-lg p-2 text-brand-sand hover:bg-white/10 hover:text-brand-cream md:hidden cursor-pointer"
        aria-label="Toggle Menu"
        >
        {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
    </div>

    {/* เมนู Dropdown บนมือถือ */}
    {mobileOpen && (
        <div className="border-t border-brand-sand/20 bg-brand-dark px-4 py-3 md:hidden">
        <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
                <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                    ? "bg-brand-accent text-brand-cream"
                    : "text-brand-sand hover:bg-white/10 hover:text-brand-cream"
                }`}
                >
                <Icon className="h-4 w-4" />
                {item.label}
                </button>
            );
            })}
        </div>
        </div>
    )}
    </header>
);
}