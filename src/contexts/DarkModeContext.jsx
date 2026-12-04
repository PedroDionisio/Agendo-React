import { createContext, useContext, useEffect } from "react";
import { useLocalStorageState } from "../hooks/useLocalStorageState";

const DarkModeContext = createContext();

function DarkModeProvider({ children }) {
  const [isDarkMode, setIsDarkMode] = useLocalStorageState(
    window.matchMedia("(prefers-color-scheme: dark)").matches,
    "isDarkMode",
  );

  useEffect(
    function () {
      document.documentElement.classList.toggle("dark", isDarkMode);
    },
    [isDarkMode],
  );

  function toggleDarkMode() {
    const next = !isDarkMode;
    document.documentElement.classList.toggle("dark", next);
    setIsDarkMode(next);
  }

  return (
    <DarkModeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      {children}
    </DarkModeContext.Provider>
  );
}

function useDarkMode() {
  const context = useContext(DarkModeContext);
  if (context === undefined)
    throw new Error("useDarkMode tem de ser usado dentro do DarkModeProvider");
  return context;
}

export { DarkModeProvider, useDarkMode };
