// dialogue.js — the bottom dialogue bar with a typewriter effect.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./state.js";

export const DIALOGUE_BOX = { x: 90, y: 592, w: CANVAS_WIDTH - 180, h: 96 };

const CHARS_PER_TICK = 2;

export function say(state, speaker, lines) {
  const list = Array.isArray(lines) ? lines : [lines];
  state.dialogue = { speaker, lines: list, lineIndex: 0, shown: 0, done: false };
}

export function advanceDialogue(state) {
  const d = state.dialogue;
  if (d.done) return true;
  const current = d.lines[d.lineIndex];
  if (d.shown < current.length) {
    d.shown = current.length; // finish the line at once
    return false;
  }
  if (d.lineIndex + 1 < d.lines.length) {
    d.lineIndex += 1;
    d.shown = 0;
    return false;
  }
  d.done = true;
  return true;
}

export function tickDialogue(state) {
  const d = state.dialogue;
  if (d.done) return;
  const current = d.lines[d.lineIndex];
  if (d.shown < current.length) d.shown = Math.min(current.length, d.shown + CHARS_PER_TICK);
}

export function drawDialogueBar(ctx, state) {
  const d = state.dialogue;
  const box = DIALOGUE_BOX;
  ctx.save();
  ctx.fillStyle = "rgba(24, 14, 8, 0.92)";
  roundRect(ctx, box.x, box.y, box.w, box.h, 12);
  ctx.fill();
  ctx.strokeStyle = "#c9a86a";
  ctx.lineWidth = 2;
  ctx.stroke();
  if (!d.done && d.lines.length > 0) {
    const current = d.lines[d.lineIndex];
    const text = current.slice(0, d.shown);
    ctx.fillStyle = "#e8c87a";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(d.speaker, box.x + 22, box.y + 12);
    ctx.fillStyle = "#f4e8c8";
    ctx.font = "19px Georgia, serif";
    wrapText(ctx, text, box.x + 22, box.y + 40, box.w - 44, 24);
    const more = d.shown < current.length || d.lineIndex + 1 < d.lines.length;
    if (more) {
      ctx.fillStyle = "#c9a86a";
      ctx.font = "14px Georgia, serif";
      ctx.textAlign = "right";
      ctx.fillText("click to continue ▸", box.x + box.w - 16, box.y + box.h - 24);
    }
  } else {
    ctx.fillStyle = "#8a7a5c";
    ctx.font = "italic 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText("Click something in the room — the workbench, the drawer, Marmalade, the window.", box.x + 22, box.y + 36);
  }
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let lineY = y;
  for (const word of words) {
    const trial = line === "" ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== "") {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = trial;
    }
  }
  ctx.fillText(line, x, lineY);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
