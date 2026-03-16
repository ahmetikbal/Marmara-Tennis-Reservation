import { getSession } from "@/lib/auth";
import Link from "next/link";
import LogoutButton from "./LogoutButton";

export default async function Navigation() {
  const session = await getSession();

  if (!session) return null; // don't show nav on login page

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3">
              <img src="/mutenis.jpg" alt="Marmara Tenis" className="w-10 h-10 rounded-lg shadow-sm" />
              <span className="text-xl font-bold bg-gradient-to-r from-red-600 to-red-500 bg-clip-text text-transparent hidden sm:inline-block">
                Marmara Tenis
              </span>
            </Link>
            <div className="flex gap-4 sm:ml-4 overflow-x-auto whitespace-nowrap hide-scrollbar max-w-[50vw]">
              <Link
                href="/"
                className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Rezervasyon
              </Link>
              {(session.role === "trainer" || session.role === "admin") && (
                <Link
                  href="/trainer"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Antrenör Paneli
                </Link>
              )}
              {session.role === "admin" && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Yönetim Paneli
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 hidden sm:inline-block">
              {session.student_id} ({session.role})
            </span>
            <LogoutButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
