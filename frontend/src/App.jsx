import { useState } from "react";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import { CLUB_INFO } from "./data/products";

export default function App() {
  const [activePage, setActivePage] = useState("home");

  const handleNavigate = (pageId) => {
    setActivePage(pageId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-dark selection:bg-brand-accent selection:text-brand-cream">
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      <main className="flex-1 w-full">
        {activePage === "home" && <HomePage onNavigate={handleNavigate} />}

        {activePage !== "home" && (
          <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-12">
            {activePage === "order" && (
              <div className="rounded-2xl border border-brand-sand bg-white/80 p-8 text-center shadow-sm">
                Order Page (กำลังจะสร้างใน Step 4)
              </div>
            )}
            {activePage === "track" && (
              <div className="rounded-2xl border border-brand-sand bg-white/80 p-8 text-center shadow-sm">
                Track Page (กำลังจะสร้างใน Step 5)
              </div>
            )}
            {activePage === "about" && (
              <div className="rounded-2xl border border-brand-sand bg-white/80 p-8 text-center shadow-sm">
                About Page (กำลังจะสร้างใน Step 6)
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-brand-sand/30 bg-brand-dark py-12 text-brand-sand">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 text-xs sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold tracking-[0.2em] text-brand-cream">
              KWOLF • ENGINEERING, KMITL
            </p>
            <p className="mt-1 text-brand-sand/75">
              © 2026 Official Merchandise Pre-Order System. All rights reserved.
            </p>
          </div>
          <p className="text-center sm:text-right">
            ติดตามประกาศวันนัดรับและเลขพัสดุได้ที่{" "}
            <a
              href={CLUB_INFO.igUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand-accent underline-offset-4 hover:underline"
            >
              {CLUB_INFO.igHandle}
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}