import { Search, Bell, HelpCircle, Settings, ChevronDown, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useState, useRef, useEffect } from "react";

const MsHeader = () => {
  const { session, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const userEmail = session?.user?.email || "";
  const displayName = session?.user?.user_metadata?.display_name || userEmail.split("@")[0];
  const initial = (displayName[0] || "А").toUpperCase();

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="h-11 flex items-center px-3 gap-2 shrink-0" style={{ background: "hsl(214 80% 45%)" }}>
      <div className="flex items-center gap-2 mr-4">
        <div className="flex items-center gap-1">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="white" opacity="0.9"/>
            <path d="M8 10l2 2 4-4" stroke="hsl(214 80% 45%)" strokeWidth="2" fill="none"/>
          </svg>
          <span className="text-sm font-medium" style={{ color: "white" }}>МойСклад</span>
        </div>
      </div>

      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: "rgba(255,255,255,0.6)" }} />
          <input
            type="text"
            placeholder="Поиск (Ctrl+K)"
            className="w-full h-7 pl-7 pr-3 rounded text-xs border-0 focus:outline-none focus:ring-1 focus:ring-white/30"
            style={{ background: "rgba(255,255,255,0.15)", color: "white" }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1 ml-auto">
        <button className="p-1.5 rounded hover:bg-white/10 transition-colors">
          <HelpCircle className="h-4 w-4" style={{ color: "rgba(255,255,255,0.8)" }} />
        </button>
        <button className="p-1.5 rounded hover:bg-white/10 transition-colors relative">
          <Bell className="h-4 w-4" style={{ color: "rgba(255,255,255,0.8)" }} />
          <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full" style={{ background: "hsl(0 72% 51%)" }} />
        </button>
        <button className="p-1.5 rounded hover:bg-white/10 transition-colors">
          <Settings className="h-4 w-4" style={{ color: "rgba(255,255,255,0.8)" }} />
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-1 ml-1 px-2 py-1 rounded hover:bg-white/10 cursor-pointer transition-colors"
          >
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium" style={{ background: "rgba(255,255,255,0.2)", color: "white" }}>
              {initial}
            </div>
            <ChevronDown className="h-3 w-3" style={{ color: "rgba(255,255,255,0.7)" }} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1 w-56 bg-card border border-border rounded-lg shadow-lg z-50 py-1">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-[13px] font-medium text-foreground truncate">{displayName}</p>
                <p className="text-[11px] text-muted-foreground truncate">{userEmail}</p>
              </div>
              <button
                onClick={signOut}
                className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-destructive hover:bg-muted transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Выйти
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default MsHeader;
