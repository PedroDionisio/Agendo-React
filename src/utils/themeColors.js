export function cssColor(variable) {
  const channels = getComputedStyle(document.documentElement)
    .getPropertyValue(variable)
    .trim();
  return `rgb(${channels})`;
}
