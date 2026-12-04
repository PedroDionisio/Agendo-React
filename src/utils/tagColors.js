export const TAG_COLORS = {
  cinzento: { label: "Cinzento", bg: "#e3e2e0", text: "#32302c", solid: "#787774" },
  castanho: { label: "Castanho", bg: "#eee0da", text: "#442a1e", solid: "#9f6b53" },
  laranja: { label: "Laranja", bg: "#fadec9", text: "#49290e", solid: "#d9730d" },
  verde: { label: "Verde", bg: "#dbeddb", text: "#1c3829", solid: "#448361" },
  azul: { label: "Azul", bg: "#d3e5ef", text: "#183347", solid: "#337ea9" },
  roxo: { label: "Roxo", bg: "#e8deee", text: "#412454", solid: "#9065b0" },
  rosa: { label: "Rosa", bg: "#f5e0e9", text: "#4c2337", solid: "#c14c8a" },
};

export const DEFAULT_TAG_COLOR = "cinzento";

export function tagColor(key) {
  return TAG_COLORS[key] ?? TAG_COLORS[DEFAULT_TAG_COLOR];
}
