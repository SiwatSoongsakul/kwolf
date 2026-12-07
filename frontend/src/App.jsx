import { useState } from "react";
import Navbar from "./components/Navbar";
import { CLUB_INFO } from "./data/products";

export default function App() {
  const [activePage, setActivePage] = useState("home");

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-800">
      <Navbar activePage={activePage} onNavigate={setActivePage} />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">
        {activePage === "home" && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            Home Page (กำลังจะสร้างใน Step 3)
          </div>
        )}
        {activePage === "order" && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            Order Page (กำลังจะสร้างใน Step 4)
          </div>
        )}
        {activePage === "track" && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            Track Page (กำลังจะสร้างใน Step 5)
          </div>
        )}
        {activePage === "about" && (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            About Page (กำลังจะสร้างใน Step 6)
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p>© 2026 {CLUB_INFO.name} • Official Pre-Order Website</p>
        <p className="mt-1">
          ติดตามประกาศวันนัดรับและเลขพัสดุได้ที่ Instagram:{" "}
          <a
            href={CLUB_INFO.igUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            {CLUB_INFO.igHandle}
          </a>
        </p>
      </footer>
    </div>
  );
}