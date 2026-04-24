import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Menu, X, User, LogOut } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, signOut, role } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50">
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary-light to-accent" />
      <nav className="border-b border-border/70 bg-white/80 shadow-lg backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md">
              <span className="text-lg font-semibold">CL</span>
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight text-slate-900">CityLaw Connect</p>
              <p className="text-[11px] uppercase tracking-[0.25em] text-slate-400">AI Legal Suite</p>
            </div>
          </Link>

          {user && (
            <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
              <Link to={role === "lawyer" ? "/lawyer/dashboard" : "/dashboard"} className="transition hover:text-primary">
                Dashboard
              </Link>
              <Link to="/lawyers" className="transition hover:text-primary">
                Find Lawyers
              </Link>
              <Link to="/chat" className="transition hover:text-primary">
                Legal Chat
              </Link>
              <Link to="/resources" className="transition hover:text-primary">
                Resources
              </Link>
              <Link to="/cases" className="transition hover:text-primary">
                My Cases
              </Link>
              {role === "admin" && (
                <Link to="/admin" className="transition hover:text-primary">
                  Admin
                </Link>
              )}
            </div>
          )}

          <div className="hidden items-center gap-4 md:flex">
            {user ? (
              <>
                <Link to="/profile" className="flex items-center gap-2 text-sm text-slate-600 transition hover:text-primary">
                  <User size={18} />
                  Profile
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 text-sm text-slate-600 transition hover:text-primary"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/auth/login" className="text-sm text-slate-600 transition hover:text-primary">
                  Login
                </Link>
                <Link to="/auth/register" className="btn-primary px-5 py-2 text-sm">
                  Get Started
                </Link>
                <Link to="/lawyer/login" className="text-sm text-slate-600 transition hover:text-primary">
                  Lawyer Login
                </Link>
              </>
            )}
          </div>

          <button
            className="text-slate-700 md:hidden"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && user && (
          <div className="border-t border-slate-200/60 bg-white/95 px-4 py-4 md:hidden">
            <div className="space-y-2 text-sm text-slate-600">
              <Link
                to={role === "lawyer" ? "/lawyer/dashboard" : "/dashboard"}
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Dashboard
              </Link>
              <Link
                to="/lawyers"
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Find Lawyers
              </Link>
              <Link
                to="/chat"
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Legal Chat
              </Link>
              <Link
                to="/resources"
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Resources
              </Link>
              <Link
                to="/cases"
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                My Cases
              </Link>
              <Link
                to="/profile"
                className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                onClick={() => setMobileMenuOpen(false)}
              >
                Profile
              </Link>
              {role === "admin" && (
                <Link
                  to="/admin"
                  className="block rounded-lg px-3 py-2 transition hover:bg-slate-50 hover:text-primary"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Admin
                </Link>
              )}
              <button
                onClick={() => {
                  handleSignOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full rounded-lg px-3 py-2 text-left transition hover:bg-slate-50 hover:text-primary"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
