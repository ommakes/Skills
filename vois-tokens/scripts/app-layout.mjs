import { navFor, navWhilePushOpen, pushFits, overlayWidth, frame } from "./grid-logic.mjs";

// DS-GRID-001–005, DS-PANEL-002–006. Widths use the same units as the supplied tokens.
// Persist collapsed only on explicit user action. An inspector may temporarily force the rail.
export function appLayout(tokens, width, { collapsed = false, inspector = false,
  panelWidth = tokens.panel.pushDefault, fill = false, tier = "sm" } = {}) {
  const preferred = navFor(tokens, width, "app");
  const panel = tokens.panel;
  if (!Number.isFinite(panelWidth)) throw new TypeError("Expected a finite panel width");
  const size = Math.min(panel.pushMax, Math.max(panel.pushMin, panelWidth));
  const push = inspector && pushFits(tokens, width, size);
  const side = push ? navWhilePushOpen(tokens, width, size) : preferred;
  const navWidth = collapsed && side ? tokens.nav.rail : side;
  const region = width - navWidth - (push ? size : 0);
  return {
    nav: !side ? "bottom" : navWidth === tokens.nav.rail ? "rail" : "sidebar",
    navWidth, region,
    inspector: !inspector ? "closed" : push ? "push" : side ? "overlay" : "full",
    inspectorWidth: !inspector ? 0 : push ? size : overlayWidth(tokens, width, tier),
    grid: frame(tokens, region, { fill })
  };
}
