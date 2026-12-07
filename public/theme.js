// Aplica o tema antes de a página aparecer, para não piscar em claro.
// Fica num ficheiro à parte para a Content-Security-Policy não precisar de 'unsafe-inline'.
try {
  const saved = localStorage.getItem("isDarkMode");
  const isDark =
    saved !== null
      ? JSON.parse(saved)
      : window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (isDark) document.documentElement.classList.add("dark");
} catch {
  // sem acesso ao localStorage: fica o tema claro
}
