// main.js — boots the game: canvas loop, mouse + keyboard input, walking,
// hotspot use, and the ?shot= presets the maker uses for screenshots.
import { CANVAS_WIDTH, CANVAS_HEIGHT, createGameState, showToast } from "./state.js";
import { drawScene } from "./scene.js";
import { drawWren, drawMarmalade, updateWren, walkWrenTo } from "./characters.js";
import { HOTSPOTS, hotspotAt, updateHover, drawHotspotHighlights } from "./hotspots.js";
import { say, advanceDialogue, tickDialogue, drawDialogueBar } from "./dialogue.js";
import { drawInventoryStrip, inventorySlotAt, selectInventoryItem } from "./inventory.js";
import { examineHotspot, useItemOnHotspot, pokeCat, updateWinNotes } from "./puzzles.js";
import { ensureAudio, playClick } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createGameState();
// Exposed for automated playtesting only; the game never reads it back.
window.__wrenState = state;

let lastTime = performance.now();
let pendingAction = null; // { hotspot } to run once Wren arrives
let showTitle = true;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

function arriveAndAct(hotspot) {
  const w = state.wren;
  walkWrenTo(state, hotspot.standX);
  pendingAction = { hotspot };
}

function runPendingAction() {
  if (!pendingAction) return;
  if (state.wren.walking) return;
  const { hotspot } = pendingAction;
  pendingAction = null;
  const selected = state.selectedItem
    ? state.inventory.find((item) => item.id === state.selectedItem)
    : null;
  if (selected) {
    useItemOnHotspot(state, selected, hotspot);
  } else if (hotspot.id === "cat") {
    pokeCat(state);
  } else {
    examineHotspot(state, hotspot);
  }
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  updateHover(state);
  canvas.style.cursor = state.hoveredHotspot ? "pointer" : "default";
});

canvas.addEventListener("click", (event) => {
  ensureAudio();
  const p = canvasPoint(event);
  if (showTitle) {
    showTitle = false;
    say(state, "Wren", "Aunt Bramble's music box has gone silent on the night of the midnight fair. I have a brass key, a ball of yarn — and one evening to fix it.");
    return;
  }
  // Inventory clicks always select an item, even while dialogue is showing.
  const clickedItem = inventorySlotAt(state, p.x, p.y);
  if (clickedItem) {
    selectInventoryItem(state, clickedItem.id);
    playClick();
    return;
  }
  // Clicking the dialogue bar advances it.
  if (p.y >= 592) {
    advanceDialogue(state);
    return;
  }
  if (!state.dialogue.done) {
    advanceDialogue(state);
    return;
  }
  const hotspot = hotspotAt(p.x, p.y);
  if (hotspot) {
    playClick();
    arriveAndAct(hotspot);
    return;
  }
  // Empty floor: just walk there.
  walkWrenTo(state, p.x);
  playClick();
});

document.addEventListener("keydown", (event) => {
  ensureAudio();
  if (event.key === "Tab") {
    event.preventDefault();
    const current = HOTSPOTS.indexOf(state.hoveredHotspot);
    const next = HOTSPOTS[(current + (event.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length];
    state.hoveredHotspot = next;
    state.mouse.x = next.x + next.w / 2;
    state.mouse.y = next.y + next.h / 2;
    return;
  }
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    if (showTitle) {
      showTitle = false;
      say(state, "Wren", "Aunt Bramble's music box has gone silent on the night of the midnight fair. I have a brass key, a ball of yarn — and one evening to fix it.");
      return;
    }
    if (!state.dialogue.done) {
      advanceDialogue(state);
      return;
    }
    if (state.hoveredHotspot) arriveAndAct(state.hoveredHotspot);
    return;
  }
  if (event.key === "Escape") {
    state.selectedItem = null;
    advanceDialogue(state);
    return;
  }
  if (event.key === "r" || event.key === "R") {
    restartGame();
    return;
  }
  const digit = Number.parseInt(event.key, 10);
  if (digit >= 1 && digit <= state.inventory.length) {
    selectInventoryItem(state, state.inventory[digit - 1].id);
  }
  if (event.key === "ArrowLeft") walkWrenTo(state, state.wren.x - 90);
  if (event.key === "ArrowRight") walkWrenTo(state, state.wren.x + 90);
});

function restartGame() {
  const fresh = createGameState();
  Object.assign(state, fresh);
  pendingAction = null;
  showTitle = true;
}

function drawTitle(ctx, t) {
  ctx.save();
  ctx.fillStyle = "rgba(16, 10, 5, 0.72)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8c87a";
  ctx.font = "bold 54px Georgia, serif";
  ctx.fillText("Wren and the", CANVAS_WIDTH / 2, 250);
  ctx.fillText("Midnight Music Box", CANVAS_WIDTH / 2, 318);
  ctx.fillStyle = "#f4e8c8";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("A point-and-click tale in Aunt Bramble's attic workshop", CANVAS_WIDTH / 2, 372);
  ctx.fillStyle = "#c9a86a";
  ctx.font = "18px Georgia, serif";
  ctx.fillText("Fix the music box before the midnight fair — click to begin", CANVAS_WIDTH / 2, 430);
  const pulse = 0.6 + 0.4 * Math.sin(t / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("▶  CLICK TO BEGIN", CANVAS_WIDTH / 2, 500);
  ctx.restore();
}

function drawWinBanner(ctx) {
  ctx.save();
  ctx.fillStyle = "rgba(24, 14, 8, 0.88)";
  ctx.beginPath();
  ctx.roundRect(290, 120, 700, 92, 14);
  ctx.fill();
  ctx.strokeStyle = "#e8c87a";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("♪  The music box sings again!  ♪", CANVAS_WIDTH / 2, 162);
  ctx.fillStyle = "#f4e8c8";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText("The fair is saved — press R to play again.", CANVAS_WIDTH / 2, 194);
  ctx.restore();
}

function drawWinNotes(ctx) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const note of state.notes) {
    ctx.globalAlpha = Math.max(0, note.life);
    ctx.fillStyle = "#ffe9a8";
    ctx.font = `${note.size}px Georgia, serif`;
    ctx.fillText(note.char, note.x, note.y);
  }
  ctx.restore();
}

function drawToast(ctx) {
  if (!state.toast || Date.now() > state.toastUntil) return;
  ctx.save();
  ctx.font = "bold 18px Georgia, serif";
  const w = ctx.measureText(state.toast).width + 32;
  ctx.fillStyle = "rgba(24, 14, 8, 0.92)";
  ctx.beginPath();
  ctx.roundRect((CANVAS_WIDTH - w) / 2, 52, w, 36, 10);
  ctx.fill();
  ctx.strokeStyle = "#e8c87a";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(state.toast, CANVAS_WIDTH / 2, 71);
  ctx.restore();
}

// Screenshot presets: ?shot=1..4 puts the game in a state reachable by play,
// so the maker's screenshots are real renders of the game's own code.
function applyShotPreset() {
  const shot = new URLSearchParams(window.location.search).get("shot");
  if (!shot) return;
  showTitle = false;
  if (shot === "1") {
    say(state, "Wren", "Aunt Bramble's music box has gone silent on the night of the midnight fair. I have a brass key, a ball of yarn — and one evening to fix it.");
  } else if (shot === "2") {
    state.flags.drawerUnlocked = true;
    state.flags.gearFound = true;
    state.inventory.push({ id: "copperGear", name: "Copper Gear", kind: "gear" });
    state.wren.x = 380;
    state.wren.targetX = 380;
    state.hoveredHotspot = HOTSPOTS.find((h) => h.id === "cat");
    state.mouse.x = 600;
    state.mouse.y = 440;
    say(state, "Wren", "The gear is in my pocket. Now — where is the winding key? Marmalade is asleep on something small and brass...");
  } else if (shot === "3") {
    state.flags.drawerUnlocked = true;
    state.flags.gearFound = true;
    state.flags.gearInstalled = true;
    state.flags.yarnGiven = true;
    state.flags.windingKeyFound = true;
    state.flags.talkedToCat = true;
    state.inventory = [
      { id: "windingKey", name: "Winding Key", kind: "windingKey" },
    ];
    state.wren.x = 720;
    state.wren.targetX = 720;
    state.wren.facing = -1;
    say(state, "Marmalade", "Mrrp. (She bats the yarn, then looks at you with great satisfaction.) The winding key glints under her paw — she has decided you may have it.");
  } else if (shot === "4") {
    state.flags.drawerUnlocked = true;
    state.flags.gearFound = true;
    state.flags.gearInstalled = true;
    state.flags.yarnGiven = true;
    state.flags.windingKeyFound = true;
    state.flags.keyWound = true;
    state.flags.won = true;
    state.inventory = [];
    state.wren.x = 820;
    state.wren.targetX = 820;
    state.wren.facing = -1;
    for (let i = 0; i < 18; i++) {
      state.notes.push({
        x: 880 + Math.random() * 220,
        y: 280 + Math.random() * 100,
        vy: -(18 + Math.random() * 30),
        vx: (Math.random() - 0.5) * 14,
        life: 0.7 + Math.random() * 0.3,
        size: 14 + Math.random() * 12,
        char: ["♪", "♫", "♩"][i % 3],
      });
    }
    say(state, "Wren", "Click. Click. Click — and the music box wakes up. The tune spills out of the window and down to the fair!");
  }
  // Finish typing the preset dialogue at once so the shot is fully readable.
  state.dialogue.shown = state.dialogue.lines[0].length;
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  updateWren(state, dt);
  tickDialogue(state);
  updateWinNotes(state, dt);
  runPendingAction();
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawScene(ctx, state, now);
  drawHotspotHighlights(ctx, state, now);
  drawMarmalade(ctx, state, now);
  drawWren(ctx, state);
  drawWinNotes(ctx);
  drawInventoryStrip(ctx, state);
  drawDialogueBar(ctx, state);
  drawToast(ctx);
  if (state.flags.won) drawWinBanner(ctx);
  if (showTitle) drawTitle(ctx, now);
  requestAnimationFrame(frame);
}

applyShotPreset();
requestAnimationFrame(frame);
