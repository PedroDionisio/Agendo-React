const LABELS = {
  cinzento: "Cinzento",
  castanho: "Castanho",
  laranja: "Laranja",
  verde: "Verde",
  azul: "Azul",
  roxo: "Roxo",
  rosa: "Rosa",
};

export const TAG_COLORS = Object.fromEntries(
  Object.entries(LABELS).map(([key, label]) => [
    key,
    {
      label,
      bg: `rgb(var(--tag-${key}-bg))`,
      text: `rgb(var(--tag-${key}-text))`,
      solid: `rgb(var(--tag-${key}-solid))`,
      solidVar: `--tag-${key}-solid`,
    },
  ]),
);

export const DEFAULT_TAG_COLOR = "cinzento";

export function tagColor(key) {
  return TAG_COLORS[key] ?? TAG_COLORS[DEFAULT_TAG_COLOR];
}
