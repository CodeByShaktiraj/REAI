import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { ScanSearch, LayoutGrid, LogOut, GitCompareArrows, ShieldAlert, Zap, Menu, X } from "lucide-react";
import NotificationBell from "@/components/NotificationBell";
import { useProfile } from "@/hooks/useUser";
import type { RootState } from "@/store/store";
import { clearCredentials } from "@/store/store";

const navItem =
  "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const accessToken = useSelector((s: RootState) => s.auth.accessToken);
  const role = useSelector((s: RootState) => s.auth.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { data: profile } = useProfile(Boolean(accessToken));

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-canvas bg-scan-grid text-ink-primary flex flex-col">
      <header className="border-b border-border-subtle bg-surface/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 md:px-6 py-3">
          <NavLink to="/" className="flex items-center gap-2 flex-shrink-0">
            <ScanSearch className="w-5 h-5 text-signal" strokeWidth={2.25} />
            <span className="font-display font-semibold tracking-tight text-[15px] hidden sm:inline">
              REAI <span className="text-ink-muted font-normal">/ Reverse Engineer AI</span>
            </span>
            <span className="font-display font-semibold tracking-tight text-[15px] sm:hidden">
              REAI
            </span>
          </NavLink>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${navItem} ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
              }
            >
              <LayoutGrid className="w-4 h-4" /> <span className="hidden lg:inline">Dashboard</span>
            </NavLink>
            {accessToken && (
              <NavLink
                to="/compare"
                className={({ isActive }) =>
                  `${navItem} ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
                }
              >
                <GitCompareArrows className="w-4 h-4" /> <span className="hidden lg:inline">Compare</span>
              </NavLink>
            )}
            {accessToken && role === "admin" && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `${navItem} ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
                }
              >
                <ShieldAlert className="w-4 h-4" /> <span className="hidden lg:inline">Admin</span>
              </NavLink>
            )}
            {accessToken && (
              <>
                {profile && (
                  <span className="flex items-center gap-1 text-xs font-mono text-ink-secondary px-2 hidden xl:flex">
                    <Zap className="w-3.5 h-3.5 text-signal" /> {profile.credits} credits
                  </span>
                )}
                <NotificationBell />
              </>
            )}
            {accessToken && (
              <button
                onClick={() => {
                  dispatch(clearCredentials());
                  navigate("/login");
                }}
                className={`${navItem} text-ink-secondary hover:text-tier-estimated`}
              >
                <LogOut className="w-4 h-4" /> <span className="hidden lg:inline">Sign out</span>
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            {accessToken && <NotificationBell />}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-ink-secondary hover:text-ink-primary rounded-md"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border-subtle bg-surface/95 backdrop-blur">
            <nav className="flex flex-col p-4 gap-2">
              <NavLink
                to="/dashboard"
                onClick={handleNavClick}
                className={({ isActive }) =>
                  `${navItem} w-full justify-start ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
                }
              >
                <LayoutGrid className="w-4 h-4" /> Dashboard
              </NavLink>
              {accessToken && (
                <NavLink
                  to="/compare"
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    `${navItem} w-full justify-start ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
                  }
                >
                  <GitCompareArrows className="w-4 h-4" /> Compare
                </NavLink>
              )}
              {accessToken && role === "admin" && (
                <NavLink
                  to="/admin"
                  onClick={handleNavClick}
                  className={({ isActive }) =>
                    `${navItem} w-full justify-start ${isActive ? "text-ink-primary bg-surface-raised" : "text-ink-secondary hover:text-ink-primary"}`
                  }
                >
                  <ShieldAlert className="w-4 h-4" /> Admin
                </NavLink>
              )}
              {accessToken && profile && (
                <div className="flex items-center gap-1 text-xs font-mono text-ink-secondary px-3 py-2 md:hidden">
                  <Zap className="w-3.5 h-3.5 text-signal" /> {profile.credits} credits
                </div>
              )}
              {accessToken && (
                <button
                  onClick={() => {
                    dispatch(clearCredentials());
                    navigate("/login");
                    handleNavClick();
                  }}
                  className={`${navItem} w-full justify-start text-ink-secondary hover:text-tier-estimated`}
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-10">{children}</main>

      <footer className="border-t border-border-subtle py-4 md:py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-xs text-ink-muted font-mono">
          REAI analyzes only publicly served content. It never bypasses authentication,
          brute-forces credentials, or exploits vulnerabilities.
        </div>
      </footer>
    </div>
  );
}
