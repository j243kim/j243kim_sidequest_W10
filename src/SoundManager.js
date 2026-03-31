// src/SoundManager.js
// Audio playback (SYSTEM layer).
//
// Responsibilities:
// - Load sound assets during preload() (via loadSound)
// - Play sounds by key (SFX/music)
// - Provide a simple abstraction so gameplay code never touches audio directly
//
// Non-goals:
// - Does NOT subscribe to EventBus directly (Game wires events → play())
// - Does NOT decide when events happen (WORLD logic emits events)
// - Does NOT manage UI
//
// Architectural notes:
// - Game connects EventBus events (leaf:collected, player:damaged, etc.) to SoundManager.play().
// - This keeps audio concerns isolated from gameplay and supports easy swapping/muting.

export class SoundManager {
  constructor() {
    this.sfx = {};
    this._musicVolume = 0.5;
    this._sfxVolume = 0.7;
  }

  load(name, path) {
    this.sfx[name] = loadSound(path);
  }

  play(name) {
    const snd = this.sfx[name];
    if (!snd) return;
    if (typeof snd.setVolume === "function") snd.setVolume(this._sfxVolume);
    snd.play();
  }

  playLoop(name) {
    const snd = this.sfx[name];
    if (!snd) return;

    if (typeof snd.isPlaying === "function" && snd.isPlaying()) return;

    if (typeof snd.setVolume === "function") snd.setVolume(this._musicVolume);
    if (typeof snd.setLoop === "function") snd.setLoop(true);
    if (typeof snd.loop === "function") {
      snd.loop();
      return;
    }

    snd.play?.();
  }

  stop(name) {
    this.sfx[name]?.stop?.();
  }

  get musicVolume() {
    return this._musicVolume;
  }

  set musicVolume(v) {
    this._musicVolume = Math.max(0, Math.min(1, v));
    const music = this.sfx["music"];
    if (music && typeof music.setVolume === "function") {
      music.setVolume(this._musicVolume);
    }
  }

  get sfxVolume() {
    return this._sfxVolume;
  }

  set sfxVolume(v) {
    this._sfxVolume = Math.max(0, Math.min(1, v));
  }
}
