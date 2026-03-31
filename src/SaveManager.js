// src/SaveManager.js
// Save/Load system (SYSTEM layer).
//
// Responsibilities:
// - Persist game state (score, health, player position, elapsed time) to localStorage
// - Restore game state from localStorage
// - Provide hasSave() check for UI

const SAVE_KEY = "gbda302_w10_savegame";

export class SaveManager {
  save(game) {
    if (!game || !game.level) return false;

    const player = game.level.player;
    const playerSprite = player?.sprite;
    if (!playerSprite) return false;

    const data = {
      score: game.level.score,
      health: player.health,
      maxHealth: player.maxHealth,
      playerX: playerSprite.x,
      playerY: playerSprite.y,
      elapsedMs: game.elapsedMs,
      leafStates: game.level.leafSpawns.map((item) => ({
        active: item.s.active,
        visible: item.s.visible,
      })),
      timestamp: Date.now(),
    };

    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  hasSave() {
    try {
      return localStorage.getItem(SAVE_KEY) !== null;
    } catch {
      return false;
    }
  }

  applySave(game, data) {
    if (!game || !game.level || !data) return false;

    const level = game.level;
    const player = level.player;
    const playerSprite = player?.sprite;
    if (!playerSprite) return false;

    // Restore score
    level.score = data.score ?? 0;

    // Restore health
    if (typeof data.health === "number") player.health = data.health;

    // Restore player position
    playerSprite.x = data.playerX ?? player.startX;
    playerSprite.y = data.playerY ?? player.startY;
    playerSprite.vel.x = 0;
    playerSprite.vel.y = 0;

    // Restore elapsed time
    level.elapsedMs = data.elapsedMs ?? 0;
    game.elapsedMs = data.elapsedMs ?? 0;

    // Restore leaf states
    if (Array.isArray(data.leafStates)) {
      for (let i = 0; i < level.leafSpawns.length && i < data.leafStates.length; i++) {
        const saved = data.leafStates[i];
        const item = level.leafSpawns[i];
        item.s.active = saved.active;
        item.s.visible = saved.visible;
        if (!saved.active) {
          item.s.removeColliders();
        }
      }
    }

    // Refresh HUD
    level._lastScore = null;
    level._lastHealth = null;
    level._lastMaxHealth = null;

    // Reset terminal flags
    game.won = false;
    game.lost = false;

    return true;
  }

  deleteSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
  }
}
