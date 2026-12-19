// The palette lives in styles/tokens.css. Canvas, SVG and WebGL code read it from there,
// so there is exactly one place to change a colour.

export const C = { cat: {} };

export function loadTheme() {
  const css = getComputedStyle(document.documentElement);
  const v = (name) => css.getPropertyValue(name).trim();
  const get = {
    paper: v('--paper'),
    ink: v('--ink'),
    inkMute: v('--ink-2'),
    spruce: v('--spruce'),
    spruceDeep: v('--spruce-2'),
    onSpruce: v('--on-spruce'),
    onSpruceMute: v('--on-spruce-2'),
    marigold: v('--marigold'),
    coral: v('--coral'),
    moss: v('--moss'),
    mauve: v('--mauve')
  };
  Object.assign(C, get);
  // categorical colours for the knowledge graph, drawn on the dark spruce background
  C.cat = {
    Person: get.onSpruce,
    Company: get.marigold,
    School: get.marigold,
    Award: get.marigold,
    Project: get.coral,
    Tech: get.moss,
    Concept: get.mauve
  };
  if (!C.paper || !C.marigold) console.error('theme tokens missing: styles/tokens.css must be loaded before loadTheme()');
  return C;
}
