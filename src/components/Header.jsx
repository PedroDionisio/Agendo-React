import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Avatar from "./Avatar";
import DarkModeToggle from "./DarkModeToggle";
import Logo from "./Logo";
import UserMenu from "./UserMenu";

const LINKS = [
  { to: "/", label: "Início", end: true },
  { to: "/tarefas", label: "Tarefas" },
  { to: "/calendario", label: "Calendário" },
];

const MOBILE_LINKS = [...LINKS, { to: "/definicoes", label: "Definições" }];

function navLinkClass({ isActive }) {
  return `rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive ? "bg-canvas text-ink" : "text-muted hover:text-ink"
  }`;
}

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  useEffect(
    function () {
      if (!isMenuOpen) return;

      function handleKeyDown(e) {
        if (e.key === "Escape") setIsMenuOpen(false);
      }

      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    },
    [isMenuOpen],
  );

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 sm:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={navLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 sm:flex">
          <DarkModeToggle />
          <UserMenu />
        </div>

        <div className="ml-auto flex items-center gap-1 sm:hidden">
          <DarkModeToggle />
          <button
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMenuOpen}
            className="flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-line/60"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="space-y-3 border-t border-line px-4 py-4 sm:hidden">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} src={user.avatarUrl} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {MOBILE_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeMenu}
                end={link.end}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-sm text-muted hover:bg-line/60 hover:text-ink"
          >
            <LogOut size={16} aria-hidden="true" />
            Terminar sessão
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;
