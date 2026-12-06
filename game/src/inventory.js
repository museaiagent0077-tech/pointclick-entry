// inventory.js — the strip at the bottom of the screen: Wren's pockets, drawn
// as icons, with click-to-select and number-key selection.
import { CANVAS_WIDTH } from "./state.js";

export const INVENTORY_STRIP = { x: 90, y: 500, w: CANVAS_WIDTH - 180, h: 84 };
const SLOT = 56;

export function inventorySlotAt(state, x, y) {
  const strip = INVENTORY_STRIP;
  if (y < strip.y || y > strip.y + strip.h) return null;
  const startX = strip.x + 16;
  for (let i = 0; i < state.inventory.length; i++) {
    const sx = startX + i * (SLOT + 10);
    if (x >= sx && x <= sx + SLOT) return state.inventory[i];
  }
  return null;
}

export function selectInventoryItem(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
}

export function drawInventoryStrip(ctx, state) {
  const strip = INVENTORY_STRIP;
  ctx.save();
  ctx.fillStyle = "rgba(24, 14, 8, 0.92)";
  ctx.beginPath();
  ctx.roundRect(strip.x, strip.y, strip.w, strip.h, 12);
  ctx.fill();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#e8c87a";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("POCKETS", strip.x + 16, strip.y + 16);
  ctx.fillStyle = "#8a7a5c";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("click an item, then click where to use it", strip.x + 110, strip.y + 16);
  const startX = strip.x + 16;
  state.inventory.forEach((item, i) => {
    const sx = startX + i * (SLOT + 10);
    const sy = strip.y + 26;
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? "#3d2c14" : "#241708";
    ctx.beginPath();
    ctx.roundRect(sx, sy, SLOT, SLOT - 12, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? "#ffe9a8" : "#6b5326";
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, item.kind, sx + SLOT / 2, sy + (SLOT - 12) / 2);
    ctx.fillStyle = selected ? "#ffe9a8" : "#c9a86a";
    ctx.font = "12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(item.name, sx + SLOT / 2, sy + SLOT - 6);
  });
  if (state.selectedItem) {
    const item = state.inventory.find((entry) => entry.id === state.selectedItem);
    ctx.fillStyle = "#ffe9a8";
    ctx.font = "italic 14px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(`Using: ${item ? item.name : ""} — click a hotspot`, strip.x + strip.w - 16, strip.y + 16);
  }
  ctx.restore();
}

export function drawItemIcon(ctx, kind, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === "key") {
    ctx.strokeStyle = "#d9b45c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-4, -3, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 1);
    ctx.lineTo(14, 9);
    ctx.moveTo(9, 4);
    ctx.lineTo(12, 9);
    ctx.moveTo(12, 7);
    ctx.lineTo(15, 12);
    ctx.stroke();
  } else if (kind === "yarn") {
    ctx.fillStyle = "#b03a6e";
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a2a52";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0.4, 2.6);
    ctx.arc(0, 0, 4, 1.2, 3.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.quadraticCurveTo(18, 12, 24, 6);
    ctx.stroke();
  } else if (kind === "gear") {
    ctx.strokeStyle = "#c47b3a";
    ctx.lineWidth = 3;
    ctx.fillStyle = "#c47b3a";
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a28";
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === "windingKey") {
    ctx.strokeStyle = "#d9b45c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-6, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(8, 0);
    ctx.lineTo(8, 5);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 5);
    ctx.stroke();
  }
  ctx.restore();
}
