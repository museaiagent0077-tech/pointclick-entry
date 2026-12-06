// state.js — the single game state object: flags, inventory, dialogue, Wren.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 420; // scene floor; inventory + dialogue sit below it

export function createGameState() {
  return {
    // Story flags. Marmalade the cat remembers what the player did.
    flags: {
      drawerUnlocked: false,
      gearFound: false,
      gearInstalled: false,
      yarnGiven: false,
      windingKeyFound: false,
      keyWound: false,
      catSwatted: false,
      catPetted: false,
      won: false,
      talkedToCat: false,
    },
    // Inventory: the strip always shows what Wren carries.
    inventory: [
      { id: "brassKey", name: "Brass Key", kind: "key" },
      { id: "yarnBall", name: "Ball of Yarn", kind: "yarn" },
    ],
    selectedItem: null, // inventory id, or null
    // Wren's walk: target x, current x, facing, bob phase.
    wren: { x: 420, targetX: 420, facing: 1, walking: false, bob: 0 },
    // What the mouse is over right now (hotspot id or null).
    hoveredHotspot: null,
    mouse: { x: -1, y: -1 },
    // Dialogue bar: speaker + lines, typewriter progress.
    dialogue: { speaker: "", lines: [], lineIndex: 0, shown: 0, done: true },
    // Floating music notes after the win.
    notes: [],
    // Toast line shown briefly under the scene (pickups, hints).
    toast: "",
    toastUntil: 0,
    startedAt: Date.now(),
  };
}

export function addInventoryItem(state, item) {
  if (!state.inventory.some((entry) => entry.id === item.id)) {
    state.inventory.push(item);
  }
}

export function removeInventoryItem(state, id) {
  state.inventory = state.inventory.filter((entry) => entry.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function hasInventoryItem(state, id) {
  return state.inventory.some((entry) => entry.id === id);
}

export function showToast(state, text, ms = 2600) {
  state.toast = text;
  state.toastUntil = Date.now() + ms;
}
