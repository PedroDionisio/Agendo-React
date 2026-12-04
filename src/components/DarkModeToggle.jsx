import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "../contexts/DarkModeContext";

function DarkModeToggle() {
  const { isDarkMode, toggleDarkMode } = useDarkMode();

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      aria-label="Modo escuro"
      aria-pressed={isDarkMode}
      title={isDarkMode ? "Mudar para modo claro" : "Mudar para modo escuro"}
      className="flex h-11 w-11 items-center justify-center rounded-md text-muted transition-colors hover:bg-line/60 hover:text-ink sm:h-9 sm:w-9"
    >
      {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default DarkModeToggle;
