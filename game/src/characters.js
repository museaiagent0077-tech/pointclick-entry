// characters.js — draws Wren the tinkerer and Marmalade the cat, and walks Wren
// across the floor toward whatever the player clicked.
import { FLOOR_Y } from "./state.js";

const WALK_SPEED = 260; // pixels per second

export function updateWren(state, dt) {
  const w = state.wren;
  const dx = w.targetX - w.x;
  if (Math.abs(dx) > 4) {
    w.walking = true;
    w.facing = dx > 0 ? 1 : -1;
    w.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
    w.bob += dt * 14;
  } else {
    w.walking = false;
    w.bob = 0;
  }
}

export function walkWrenTo(state, x) {
  state.wren.targetX = Math.max(80, Math.min(1200, x));
}

export function drawWren(ctx, state) {
  const w = state.wren;
  const bobY = w.walking ? Math.abs(Math.sin(w.bob)) * -5 : 0;
  const x = w.x;
  const ground = FLOOR_Y + 46;
  ctx.save();
  ctx.translate(x, ground + bobY);
  ctx.scale(w.facing, 1);
  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, -bobY + 4, 34, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs: dark boots and skirt hem, stepping while walking.
  const step = w.walking ? Math.sin(w.bob) * 9 : 0;
  ctx.fillStyle = "#2e2013";
  ctx.fillRect(-14 + step, -34, 11, 32);
  ctx.fillRect(3 - step, -34, 11, 32);
  // Teal coat.
  ctx.fillStyle = "#2e6f6a";
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.lineTo(24, -34);
  ctx.lineTo(18, -92);
  ctx.lineTo(-18, -92);
  ctx.closePath();
  ctx.fill();
  // Brass buttons down the coat.
  ctx.fillStyle = "#d9b45c";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(0, -84 + i * 16, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms, one swinging while walking.
  const swing = w.walking ? Math.sin(w.bob) * 6 : 0;
  ctx.fillStyle = "#2e6f6a";
  ctx.fillRect(-30, -88 + swing, 10, 42);
  ctx.fillRect(20, -88 - swing, 10, 42);
  // Red scarf — Wren reads by silhouette.
  ctx.fillStyle = "#b03a2e";
  ctx.fillRect(-16, -98, 32, 12);
  ctx.save();
  ctx.translate(10, -88);
  ctx.rotate(0.35 + (w.walking ? Math.sin(w.bob) * 0.12 : 0));
  ctx.fillRect(0, 0, 8, 34);
  ctx.restore();
  // Head, hair bun, face.
  ctx.fillStyle = "#f2c89b";
  ctx.beginPath();
  ctx.arc(0, -112, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#4a2f1c";
  ctx.beginPath();
  ctx.arc(0, -116, 17, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-4, -132, 8, 0, Math.PI * 2);
  ctx.fill();
  // Eyes looking the way she faces.
  ctx.fillStyle = "#1c0f06";
  ctx.beginPath();
  ctx.arc(6, -112, 2, 0, Math.PI * 2);
  ctx.arc(13, -112, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMarmalade(ctx, state, t) {
  const x = 590;
  const y = 448;
  const playing = state.flags.yarnGiven;
  const awake = state.flags.talkedToCat || state.flags.catSwatted || playing;
  ctx.save();
  ctx.translate(x, y);
  // Tail, swishing when awake.
  const swish = awake ? Math.sin(t / 260) * 10 : Math.sin(t / 900) * 3;
  ctx.strokeStyle = "#c47b3a";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-52, -6);
  ctx.quadraticCurveTo(-84, -26 + swish, -70, -44 + swish);
  ctx.stroke();
  // Curled body.
  ctx.fillStyle = "#d98a3d";
  ctx.beginPath();
  ctx.ellipse(0, -14, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tabby stripes.
  ctx.strokeStyle = "#a85e22";
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 18 - 6, -36);
    ctx.lineTo(i * 18 + 2, -16);
    ctx.stroke();
  }
  // Head, tucked when asleep, lifted when awake.
  const headY = awake ? -34 : -24;
  const headX = 48;
  ctx.fillStyle = "#d98a3d";
  ctx.beginPath();
  ctx.arc(headX, headY, 20, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.fillStyle = "#c47b3a";
  ctx.beginPath();
  ctx.moveTo(headX - 14, headY - 12);
  ctx.lineTo(headX - 8, headY - 28);
  ctx.lineTo(headX - 2, headY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(headX + 6, headY - 12);
  ctx.lineTo(headX + 12, headY - 28);
  ctx.lineTo(headX + 18, headY - 12);
  ctx.closePath();
  ctx.fill();
  if (awake) {
    // Open green eyes.
    ctx.fillStyle = "#2e6f3a";
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 2, 3.5, 0, Math.PI * 2);
    ctx.arc(headX + 15, headY - 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c0f06";
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 2, 1.5, 0, Math.PI * 2);
    ctx.arc(headX + 15, headY - 2, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Closed eyes: two sleepy curves.
    ctx.strokeStyle = "#5a3410";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(headX + 6, headY - 2, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(headX + 15, headY - 2, 4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Pink nose and whiskers.
  ctx.fillStyle = "#d96a7a";
  ctx.beginPath();
  ctx.moveTo(headX + 18, headY + 6);
  ctx.lineTo(headX + 24, headY + 6);
  ctx.lineTo(headX + 21, headY + 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(244,232,200,0.7)";
  ctx.lineWidth = 1;
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(headX + 20, headY + 4 + dy);
    ctx.lineTo(headX + 38, headY + dy);
    ctx.stroke();
  }
  // The winding key, hidden under her paw until the yarn comes out.
  if (!state.flags.windingKeyFound) {
    ctx.fillStyle = "#d9b45c";
    ctx.beginPath();
    ctx.arc(28, 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Yarn ball beside her once given, with a loose strand.
  if (playing) {
    ctx.fillStyle = "#b03a6e";
    ctx.beginPath();
    ctx.arc(-88, 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a2a52";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-88, 2, 10, 0.4, 2.6);
    ctx.arc(-88, 2, 5, 1.2, 3.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-74, 6);
    ctx.quadraticCurveTo(-50, 14, -30, 6);
    ctx.stroke();
  }
  ctx.restore();
}
