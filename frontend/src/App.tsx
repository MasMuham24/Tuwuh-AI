import { useState } from "react";
import {
  BookOpen,
  History,
  Home,
  LogIn,
  LogOut,
  ScanLine,
  Sprout,
  User as UserIcon,
} from "lucide-react";
import { AuthModal } from "./components/AuthModal";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CatalogPage } from "./pages/CatalogPage";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { ScanPage } from "./pages/ScanPage";
import { WelcomePage } from "./pages/WelcomePage";

type PageKey = "home" | "scan" | "catalog" | "history";

function AppShell() {
  const { user, signOut } = useAuth();
  const [showWelcome, setShowWelcome] = useState(true);
  const [activePage, setActivePage] = useState<PageKey>("home");
  const [catalogTab, setCatalogTab] = useState<"plants" | "diseases">("plants");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const navItems: {
    key: PageKey;
    label: string;
    shortLabel: string;
    Icon: typeof Home;
  }[] = [
    { key: "home", label: "Beranda", shortLabel: "HOME", Icon: Home },
    { key: "scan", label: "AI Scan", shortLabel: "SCAN", Icon: ScanLine },
    { key: "catalog", label: "Katalog", shortLabel: "KATALOG", Icon: BookOpen },
    { key: "history", label: "Riwayat", shortLabel: "RIWAYAT", Icon: History },
  ];

  function handleNavigateCatalog(
    tab: "plants" | "diseases",
    query: string = "",
  ) {
    setCatalogTab(tab);
    setCatalogSearch(query);
    setActivePage("catalog");
  }

  if (showWelcome && !user) {
    return (
      <>
        <WelcomePage
          onGetStarted={() => setShowWelcome(false)}
          onOpenAuth={() => setAuthModalOpen(true)}
        />
        <AuthModal
          open={authModalOpen}
          onClose={() => {
            setAuthModalOpen(false);
          }}
        />
      </>
    );
  }

  return (
    <div className="botanical-canvas flex min-h-[100dvh] flex-col md:flex-row">
      {/* Desktop & Tablet Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/60 bg-white/75 p-5 backdrop-blur-md md:flex">
        <div>
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="flex items-center gap-2.5 px-2 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1F3424] text-white shadow-sm">
              <Sprout className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-[#17231A]">
                TuwuhAI
              </span>
              <p className="text-[11px] font-medium text-stone-500">
                Smart Plant Care
              </p>
            </div>
          </button>

          <nav className="mt-8 space-y-1.5">
            {navItems.map(({ key, label, Icon }) => {
              const active = activePage === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivePage(key)}
                  className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? "btn-forest-pill text-white"
                      : "text-stone-600 hover:bg-white/90 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-stone-200/70 pt-4">
          {user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 px-1">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#233A28] text-white">
                  <UserIcon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-stone-900">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-stone-500">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-stone-200 bg-white text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="btn-forest-pill flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white"
            >
              <LogIn className="h-4 w-4" />
              <span>Masuk / Daftar</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 px-4 pt-5 pb-28 sm:px-6 md:p-8 md:pb-10">
        <div key={activePage} className="animate-enter mx-auto max-w-5xl">
          {activePage === "home" && (
            <HomePage
              onNavigateScan={() => setActivePage("scan")}
              onNavigateCatalog={handleNavigateCatalog}
              onNavigateHistory={() => setActivePage("history")}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activePage === "scan" && (
            <ScanPage
              onBack={() => setActivePage("home")}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
          {activePage === "catalog" && (
            <CatalogPage
              initialTab={catalogTab}
              initialSearch={catalogSearch}
            />
          )}
          {activePage === "history" && (
            <HistoryPage onOpenAuth={() => setAuthModalOpen(true)} />
          )}
        </div>
      </main>

      {/* Mobile Floating Glassmorphic Pill Nav */}
      <div className="pointer-events-none fixed right-0 bottom-0 left-0 z-40 flex justify-center px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden">
        <nav className="glass-nav-pill pointer-events-auto flex items-center gap-2 rounded-full border border-white/25 p-2">
          {navItems.map(({ key, shortLabel, Icon }) => {
            const active = activePage === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActivePage(key)}
                aria-label={shortLabel}
                className={`flex h-11 items-center justify-center gap-2 rounded-full transition ${
                  active
                    ? "bg-[#223927] px-4 text-white shadow-sm"
                    : "w-11 border border-white/20 bg-white/10 text-white/90 hover:bg-white/20"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {active && (
                  <span className="text-[11px] font-bold tracking-wide">
                    {shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
