// puzzles.js — the story logic: what each hotspot does, what each inventory
// item does on each hotspot, and what Marmalade remembers about the player.
import { say } from "./dialogue.js";
import { addInventoryItem, removeInventoryItem, showToast } from "./state.js";
import { playChime, playArpeggio, playThud } from "./audio.js";

export function examineHotspot(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case "musicBox":
      if (f.won) {
        say(state, "Wren", "It plays on its own now. Aunt Bramble will hear it all the way down the lane.");
      } else if (f.gearInstalled) {
        say(state, "Wren", "The copper gear is in place, turning sweet and slow. It only needs its winding key.");
      } else {
        say(state, "Wren", [
          "The music box is silent. Its copper gear is gone — and so is the winding key.",
          "Aunt Bramble built it for the midnight fair. If it stays silent, the fair stays dark.",
        ]);
      }
      break;
    case "cat":
      f.talkedToCat = true;
      if (f.yarnGiven) {
        say(state, "Marmalade", [
          "Mrrp. (She bats the yarn, then looks at you with great satisfaction.)",
          "Somewhere under her paw, the winding key glints. She has decided you may have it.",
        ]);
      } else if (f.catSwatted) {
        say(state, "Marmalade", "She opens one green eye. She remembers the hand that reached for her key. She is not impressed.");
      } else {
        say(state, "Marmalade", [
          "Marmalade is asleep on the rug, curled tight around something small and brass.",
          "She remembers every hand that has ever tried to rush her. Best not to grab.",
        ]);
      }
      break;
    case "drawer":
      if (f.drawerUnlocked) {
        say(state, "Wren", f.gearFound
          ? "The drawer stands open, empty now except for dust and the smell of cedar."
          : "The drawer is unlocked. Something copper glints inside.");
      } else {
        playThud();
        say(state, "Wren", "Locked. The keyhole is shaped like a tiny brass key — the one in my pocket, maybe.");
      }
      break;
    case "window":
      if (f.won) {
        say(state, "Wren", "The moon is high, the fair is lit, and the music box is singing. We made it.");
      } else if (f.gearInstalled) {
        say(state, "Wren", "The moon is nearly overhead. The fair starts at midnight — and the box still needs winding.");
      } else if (f.gearFound) {
        say(state, "Wren", "The moon is climbing. The gear is in my pocket; the winding key is still somewhere in this room.");
      } else {
        say(state, "Wren", [
          "Beyond the window, the fairground lanterns are going up one by one.",
          "The music box has to sing tonight. First I need its gear — and the drawer looks promising.",
        ]);
      }
      break;
    default:
      break;
  }
}

export function useItemOnHotspot(state, item, hotspot) {
  const f = state.flags;
  // The brass key only ever opens the drawer.
  if (item.id === "brassKey") {
    if (hotspot.id === "drawer") {
      if (f.drawerUnlocked) {
        say(state, "Wren", "Already open. The key did its job.");
        return;
      }
      f.drawerUnlocked = true;
      playChime();
      say(state, "Wren", [
        "The brass key turns with a soft click. The drawer slides open —",
        "Inside, wrapped in oilcloth: a copper gear, still warm from the workshop.",
      ]);
      showToast(state, "Found: Copper Gear");
      addInventoryItem(state, { id: "copperGear", name: "Copper Gear", kind: "gear" });
      f.gearFound = true;
      removeInventoryItem(state, "brassKey");
      return;
    }
    say(state, "Wren", `The brass key does nothing to the ${hotspot.label.toLowerCase()}.`);
    return;
  }
  // The yarn only ever wins over the cat.
  if (item.id === "yarnBall") {
    if (hotspot.id === "cat") {
      if (f.yarnGiven) {
        say(state, "Marmalade", "She is already deep in the yarn. Best let a champion play.");
        return;
      }
      f.yarnGiven = true;
      playChime();
      say(state, "Wren", [
        "I roll the yarn across the rug. Marmalade uncurls in one delighted bounce —",
        "and there it is, under her paw all along: the winding key!",
      ]);
      showToast(state, "Found: Winding Key");
      addInventoryItem(state, { id: "windingKey", name: "Winding Key", kind: "windingKey" });
      f.windingKeyFound = true;
      removeInventoryItem(state, "yarnBall");
      return;
    }
    say(state, "Wren", "The yarn would only tangle here. Marmalade is the one who wants it.");
    return;
  }
  // The copper gear only ever fits the music box.
  if (item.id === "copperGear") {
    if (hotspot.id === "musicBox") {
      if (f.gearInstalled) {
        say(state, "Wren", "The gear is already in place.");
        return;
      }
      f.gearInstalled = true;
      playChime();
      say(state, "Wren", "The gear drops into its cradle and clicks home. The box shivers, ready — it only needs winding now.");
      removeInventoryItem(state, "copperGear");
      return;
    }
    say(state, "Wren", "The gear fits nothing here. It belongs inside the music box.");
    return;
  }
  // The winding key only ever winds the music box, and only once the gear is in.
  if (item.id === "windingKey") {
    if (hotspot.id === "musicBox") {
      if (!f.gearInstalled) {
        say(state, "Wren", "The key turns, but nothing catches — the gear is still missing. The box needs its gear first.");
        return;
      }
      if (f.keyWound) {
        say(state, "Wren", "It is already wound. Listen — it is playing.");
        return;
      }
      f.keyWound = true;
      f.won = true;
      playArpeggio();
      say(state, "Wren", [
        "Click. Click. Click — and the music box wakes up.",
        "The tune spills out of the window and down to the fair. Aunt Bramble's music box sings again!",
      ]);
      spawnWinNotes(state);
      return;
    }
    say(state, "Wren", "The winding key is for the music box, and nothing else.");
    return;
  }
}

// Clicking the cat bare-handed: the first grab teaches her to remember you.
export function pokeCat(state) {
  const f = state.flags;
  if (f.yarnGiven) {
    examineHotspot(state, { id: "cat" });
    return;
  }
  if (!f.catSwatted) {
    f.catSwatted = true;
    f.talkedToCat = true;
    playThud();
    say(state, "Marmalade", [
      "You reach for the shiny key under her paw — Marmalade swats your hand with one soft, firm paw.",
      "She remembers that. Perhaps a gift would work better than a grab.",
    ]);
    return;
  }
  examineHotspot(state, { id: "cat" });
}

export function spawnWinNotes(state) {
  state.notes = [];
  for (let i = 0; i < 26; i++) {
    state.notes.push({
      x: 880 + Math.random() * 220,
      y: 300 + Math.random() * 80,
      vy: -(18 + Math.random() * 30),
      vx: (Math.random() - 0.5) * 14,
      life: 1,
      size: 14 + Math.random() * 12,
      char: ["♪", "♫", "♩"][i % 3],
    });
  }
}

export function updateWinNotes(state, dt) {
  for (const note of state.notes) {
    note.x += note.vx * dt;
    note.y += note.vy * dt;
    note.life -= dt * 0.35;
  }
  state.notes = state.notes.filter((note) => note.life > 0 && note.y > 40);
}
