// scene.js — paints Aunt Bramble's attic workshop: wall, window, workbench,
// drawer cabinet, rug and floor. Every shape is drawn fresh on the canvas.
import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y } from "./state.js";

function wallGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  g.addColorStop(0, "#5a3d24");
  g.addColorStop(0.6, "#6d4c2e");
  g.addColorStop(1, "#7d5a36");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y);
  // Plaster speckle for a painted feel.
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let i = 0; i < 90; i++) {
    const x = (i * 137) % CANVAS_WIDTH;
    const y = (i * 89) % FLOOR_Y;
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWindow(ctx, state, t) {
  const x = 110, y = 80, w = 220, h = 250;
  ctx.save();
  // Frame.
  ctx.fillStyle = "#3a2415";
  ctx.fillRect(x - 12, y - 12, w + 24, h + 24);
  // Night sky.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0d1b3d");
  sky.addColorStop(1, "#274b7a");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Stars, twinkling.
  ctx.fillStyle = "#ffe9a8";
  for (let i = 0; i < 14; i++) {
    const sx = x + 12 + ((i * 53) % (w - 24));
    const sy = y + 10 + ((i * 37) % (h - 60));
    const tw = 0.5 + 0.5 * Math.sin(t / 500 + i * 1.7);
    ctx.globalAlpha = 0.35 + 0.65 * tw;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = "#f6ead0";
  ctx.beginPath();
  ctx.arc(x + 158, y + 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e3d3ac";
  ctx.beginPath();
  ctx.arc(x + 146, y + 52, 7, 0, Math.PI * 2);
  ctx.arc(x + 168, y + 74, 5, 0, Math.PI * 2);
  ctx.fill();
  // Distant rooftops under the moon.
  ctx.fillStyle = "#101c38";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 46);
  ctx.lineTo(x + 60, y + h - 70);
  ctx.lineTo(x + 120, y + h - 44);
  ctx.lineTo(x + 170, y + h - 66);
  ctx.lineTo(x + w, y + h - 40);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  // Crossbars and sill.
  ctx.fillStyle = "#3a2415";
  ctx.fillRect(x + w / 2 - 5, y, 10, h);
  ctx.fillRect(x, y + h / 2 - 5, w, 10);
  ctx.fillRect(x - 22, y + h, w + 44, 14);
  ctx.restore();
}

function drawDrawerCabinet(ctx, state) {
  const x = 110, y = 290, w = 220, h = 180;
  ctx.save();
  ctx.fillStyle = "#4a2f1c";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#5d3d24";
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  // Three drawers; the top one is the locked one.
  const drawerH = 52;
  for (let i = 0; i < 3; i++) {
    const dy = y + 10 + i * (drawerH + 4);
    ctx.fillStyle = i === 0 && state.flags.drawerUnlocked ? "#7a5233" : "#6b4527";
    ctx.fillRect(x + 14, dy, w - 28, drawerH);
    ctx.strokeStyle = "#3a2415";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, dy, w - 28, drawerH);
    // Brass handle.
    ctx.fillStyle = "#d9b45c";
    ctx.beginPath();
    ctx.arc(x + w / 2, dy + drawerH / 2 + (i === 0 ? 8 : 0), 7, 0, Math.PI * 2);
    ctx.fill();
    if (i === 0) {
      // Keyhole above the handle while locked; open gap once unlocked.
      if (state.flags.drawerUnlocked) {
        ctx.fillStyle = "#1c0f06";
        ctx.fillRect(x + 14, dy, w - 28, 14);
        ctx.fillStyle = "#e8c87a";
        ctx.font = "13px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("— open —", x + w / 2, dy + 12);
      } else {
        ctx.fillStyle = "#1c0f06";
        ctx.beginPath();
        ctx.arc(x + w / 2, dy + 12, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + w / 2 - 2, dy + 12, 4, 8);
      }
    }
  }
  ctx.restore();
}

function drawWorkbench(ctx, state, t) {
  const x = 830, y = 330, w = 340, h = 160;
  ctx.save();
  // Table top and legs.
  ctx.fillStyle = "#4a2f1c";
  ctx.fillRect(x - 16, y, w + 32, 18);
  ctx.fillRect(x + 6, y + 18, 16, FLOOR_Y - y - 18);
  ctx.fillRect(x + w - 22, y + 18, 16, FLOOR_Y - y - 18);
  // Tools scattered on the bench.
  ctx.fillStyle = "#8a8f96";
  ctx.fillRect(x + 30, y - 6, 46, 5);
  ctx.fillStyle = "#b03a2e";
  ctx.fillRect(x + 30, y - 12, 10, 7);
  ctx.fillStyle = "#d9b45c";
  ctx.beginPath();
  ctx.arc(x + 250, y - 4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawMusicBox(ctx, state, t, x + 150, y - 92);
  drawLamp(ctx, x + 300, y - 150, t);
}

function drawMusicBox(ctx, state, t, cx, topY) {
  ctx.save();
  const lidOpen = state.flags.gearInstalled || state.flags.won;
  // Warm glow when it plays.
  if (state.flags.won) {
    const glow = ctx.createRadialGradient(cx, topY + 40, 10, cx, topY + 40, 130);
    glow.addColorStop(0, "rgba(255, 220, 130, 0.55)");
    glow.addColorStop(1, "rgba(255, 220, 130, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 130, topY - 90, 260, 220);
  }
  // Box body: deep mahogany with brass corners.
  ctx.fillStyle = "#6e2b1e";
  ctx.fillRect(cx - 78, topY + 34, 156, 58);
  ctx.fillStyle = "#8a3a28";
  ctx.fillRect(cx - 78, topY + 34, 156, 10);
  ctx.fillStyle = "#d9b45c";
  ctx.fillRect(cx - 78, topY + 34, 8, 58);
  ctx.fillRect(cx + 70, topY + 34, 8, 58);
  // Star emblem on the front.
  ctx.fillStyle = "#e8c87a";
  drawStar(ctx, cx, topY + 66, 5, 14, 6);
  // Lid, open once the gear is in.
  ctx.fillStyle = "#7d3222";
  if (lidOpen) {
    ctx.save();
    ctx.translate(cx - 78, topY + 34);
    ctx.rotate(-0.5);
    ctx.fillRect(0, -10, 156, 10);
    ctx.restore();
    // The little ballerina of light inside, dancing when it plays.
    if (state.flags.won) {
      const sway = Math.sin(t / 240) * 10;
      ctx.fillStyle = "#ffe9a8";
      ctx.beginPath();
      ctx.arc(cx + sway, topY + 6, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + sway, topY + 12);
      ctx.lineTo(cx + sway - 12, topY + 34);
      ctx.lineTo(cx + sway + 12, topY + 34);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillRect(cx - 78, topY + 24, 156, 10);
  }
  // Copper gear seated on the box once installed.
  if (state.flags.gearInstalled) {
    ctx.fillStyle = "#c47b3a";
    drawGear(ctx, cx + 44, topY + 30, 12);
  }
  // Winding key on the side once found.
  if (state.flags.windingKeyFound && !state.flags.keyWound) {
    ctx.strokeStyle = "#d9b45c";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx + 88, topY + 60, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 88, topY + 60);
    ctx.lineTo(cx + 78, topY + 60);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGear(ctx, cx, cy, r) {
  ctx.strokeStyle = "#c47b3a";
  ctx.fillStyle = "#c47b3a";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5));
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a5a28";
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawStar(ctx, cx, cy, points, outer, inner) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLamp(ctx, x, y, t) {
  ctx.save();
  const flicker = 0.9 + 0.1 * Math.sin(t / 300);
  const glow = ctx.createRadialGradient(x, y + 30, 6, x, y + 30, 120 * flicker);
  glow.addColorStop(0, "rgba(255, 214, 120, 0.5)");
  glow.addColorStop(1, "rgba(255, 214, 120, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 120, y - 90, 240, 220);
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(x - 3, y - 10, 6, 90);
  ctx.fillStyle = "#e8b64c";
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 12);
  ctx.lineTo(x + 34, y + 12);
  ctx.lineTo(x + 20, y - 34);
  ctx.lineTo(x - 20, y - 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.arc(x, y + 2, 7 * flicker, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRug(ctx) {
  ctx.save();
  ctx.fillStyle = "#7a2e2e";
  ctx.beginPath();
  ctx.ellipse(640, 452, 260, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 452, 220, 26, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 452, 150, 17, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
  g.addColorStop(0, "#4a2f1c");
  g.addColorStop(1, "#33200f");
  ctx.fillStyle = g;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (let x = 0; x < CANVAS_WIDTH; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 24, CANVAS_HEIGHT);
    ctx.stroke();
  }
}

function drawWallHangings(ctx) {
  ctx.save();
  // Framed star chart above the workbench.
  ctx.fillStyle = "#3a2415";
  ctx.fillRect(600, 96, 190, 130);
  ctx.fillStyle = "#101c38";
  ctx.fillRect(610, 106, 170, 110);
  ctx.fillStyle = "#ffe9a8";
  drawStar(ctx, 695, 150, 5, 26, 11);
  ctx.fillStyle = "#f4e8c8";
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("the midnight fair", 695, 202);
  // Shelf of jars between window and bench.
  ctx.fillStyle = "#3a2415";
  ctx.fillRect(380, 210, 200, 12);
  const jarColors = ["#7aa88a", "#b07a8a", "#8a9ab0"];
  jarColors.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(420 + i * 60, 192, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(410 + i * 60, 178, 6, 10);
  });
  ctx.restore();
}

export function drawScene(ctx, state, t) {
  wallGradient(ctx);
  drawWindow(ctx, state, t);
  drawWallHangings(ctx);
  drawDrawerCabinet(ctx, state);
  drawFloor(ctx);
  drawRug(ctx);
  drawWorkbench(ctx, state, t);
}
