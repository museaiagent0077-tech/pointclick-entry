// hotspots.js — the clickable places in the room: what they are, where they are,
// what the cursor says about them, and the glowing outline when hovered.
export const HOTSPOTS = [
  {
    id: "musicBox",
    label: "Music Box",
    verb: "Examine",
    x: 880, y: 210, w: 240, h: 160,
    standX: 820,
  },
  {
    id: "cat",
    label: "Marmalade the Cat",
    verb: "Talk",
    x: 470, y: 395, w: 260, h: 95,
    standX: 720,
  },
  {
    id: "drawer",
    label: "Locked Drawer",
    verb: "Open",
    x: 110, y: 290, w: 220, h: 180,
    standX: 380,
  },
  {
    id: "window",
    label: "Moonlit Window",
    verb: "Look",
    x: 110, y: 80, w: 220, h: 250,
    standX: 380,
  },
];

export function hotspotAt(x, y) {
  return HOTSPOTS.find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
}

export function updateHover(state) {
  state.hoveredHotspot = hotspotAt(state.mouse.x, state.mouse.y);
}

export function drawHotspotHighlights(ctx, state, t) {
  const hovered = state.hoveredHotspot;
  const pulse = 0.55 + 0.35 * Math.sin(t / 350);
  for (const h of HOTSPOTS) {
    const active = hovered === h;
    ctx.save();
    ctx.strokeStyle = active ? `rgba(255, 233, 168, ${pulse})` : "rgba(255, 233, 168, 0.18)";
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.setLineDash(active ? [] : [6, 6]);
    ctx.strokeRect(h.x + 3, h.y + 3, h.w - 6, h.h - 6);
    ctx.restore();
  }
  if (hovered) drawHoverLabel(ctx, hovered, state.mouse);
}

function drawHoverLabel(ctx, hotspot, mouse) {
  const text = `${hotspot.verb} — ${hotspot.label}`;
  ctx.save();
  ctx.font = "bold 15px Georgia, serif";
  const w = ctx.measureText(text).width + 24;
  let x = mouse.x + 16;
  let y = mouse.y - 34;
  if (x + w > 1280) x = mouse.x - w - 12;
  if (y < 8) y = mouse.y + 22;
  ctx.fillStyle = "rgba(24, 14, 8, 0.94)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 8);
  ctx.fill();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + 12, y + 15);
  ctx.restore();
}
