import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import Avatar from "./Avatar";

const itemClass =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-ink outline-none hover:bg-canvas focus-visible:bg-canvas focus-visible:ring-2 focus-visible:ring-accent";

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  function items() {
    return [...menuRef.current.querySelectorAll('[role="menuitem"]')];
  }

  function close({ returnFocus = true } = {}) {
    setIsOpen(false);
    if (returnFocus) buttonRef.current.focus();
  }

  useEffect(
    function () {
      if (!isOpen) return;
      items()[0].focus();

      function handlePointerDown(e) {
        if (!containerRef.current.contains(e.target)) setIsOpen(false);
      }

      document.addEventListener("pointerdown", handlePointerDown);
      return () =>
        document.removeEventListener("pointerdown", handlePointerDown);
    },
    [isOpen],
  );

  function handleButtonKeyDown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIsOpen(true);
    }
  }

  function handleMenuKeyDown(e) {
    const list = items();
    const index = list.indexOf(document.activeElement);

    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      close({ returnFocus: false });
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      list[(index + 1) % list.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      list[(index - 1 + list.length) % list.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      list[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      list.at(-1).focus();
    }
  }

  function goToSettings() {
    close({ returnFocus: false });
    navigate("/definicoes");
  }

  async function handleLogout() {
    setIsOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleButtonKeyDown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={`Menu da conta: ${user.name}`}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm font-medium text-ink transition-colors hover:bg-line/60"
      >
        <Avatar name={user.name} src={user.avatarUrl} />
        <span className="hidden max-w-[12rem] truncate lg:inline">{user.name}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Conta"
          onKeyDown={handleMenuKeyDown}
          className="absolute right-0 top-full z-20 mt-2 w-64 rounded-xl border border-line bg-surface p-1.5 shadow-lg"
        >
          <div role="none" className="flex items-center gap-3 px-3 py-2">
            <Avatar name={user.name} src={user.avatarUrl} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">
                {user.name}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          </div>
          <div role="none" className="my-1 border-t border-line" />
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={goToSettings}
            className={itemClass}
          >
            <Settings size={16} aria-hidden="true" className="text-muted" />
            Definições
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={handleLogout}
            className={itemClass}
          >
            <LogOut size={16} aria-hidden="true" className="text-muted" />
            Terminar sessão
          </button>
        </div>
      )}
    </div>
  );
}

export default UserMenu;
