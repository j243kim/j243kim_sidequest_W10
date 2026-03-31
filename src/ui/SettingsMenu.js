// src/ui/SettingsMenu.js
// Settings / Accessibility menu overlay (VIEW/UI layer).
//
// Responsibilities:
// - Provide accessible settings: music volume, SFX volume, high contrast, reduced motion
// - Navigate with arrow keys, adjust values with left/right, select with Enter
// - Persist settings to localStorage so they survive page reload
// - Apply settings in real time (contrast filter on canvas, reduced motion flag)

const SETTINGS_KEY = "gbda302_w10_settings";

export class SettingsMenu {
  constructor(pkg, assets, opts = {}) {
    this.pkg = pkg;
    this.assets = assets;
    this.soundManager = opts.soundManager || null;

    this.FONT_COLS = pkg.tuning?.hud?.font?.cols ?? pkg.tuning?.hud?.fontCols ?? 19;
    this.CELL = pkg.tuning?.hud?.font?.cell ?? pkg.tuning?.hud?.cell ?? 30;
    this.GLYPH_W = 8;
    this.GLYPH_DRAW = 10;

    this.FONT_CHARS =
      pkg.tuning?.hud?.fontChars ??
      " !\"#$%&'()*+,-./0123456789:;<=>?@" +
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`" +
        "abcdefghijklmnopqrstuvwxyz{|}~";

    this.enabled = false;
    this.selected = 0;

    // Settings values
    this.musicVolume = 50; // 0-100
    this.sfxVolume = 70; // 0-100
    this.highContrast = false;
    this.reducedMotion = false;

    this.options = [
      { label: "MUSIC VOLUME", type: "slider", key: "musicVolume" },
      { label: "SFX VOLUME", type: "slider", key: "sfxVolume" },
      { label: "HIGH CONTRAST", type: "toggle", key: "highContrast" },
      { label: "REDUCED MOTION", type: "toggle", key: "reducedMotion" },
      { label: "BACK", type: "action", key: "back" },
    ];

    // Callback to return to pause menu
    this.onBack = null;

    // Load saved settings
    this._loadSettings();
    this._applySettings();
  }

  open() {
    this.enabled = true;
    this.selected = 0;
  }

  close() {
    this.enabled = false;
    this._saveSettings();
    this._applySettings();
  }

  handleInput(evt) {
    if (!this.enabled) return false;

    if (evt.key === "ArrowUp" || evt.key === "w" || evt.key === "W") {
      this.selected = (this.selected + this.options.length - 1) % this.options.length;
      return true;
    }
    if (evt.key === "ArrowDown" || evt.key === "s" || evt.key === "S") {
      this.selected = (this.selected + 1) % this.options.length;
      return true;
    }

    const opt = this.options[this.selected];

    if (opt.type === "slider") {
      if (evt.key === "ArrowLeft" || evt.key === "a" || evt.key === "A") {
        this[opt.key] = Math.max(0, this[opt.key] - 10);
        this._applySettings();
        this._saveSettings();
        return true;
      }
      if (evt.key === "ArrowRight" || evt.key === "d" || evt.key === "D") {
        this[opt.key] = Math.min(100, this[opt.key] + 10);
        this._applySettings();
        this._saveSettings();
        return true;
      }
    }

    if (opt.type === "toggle") {
      if (
        evt.key === " " ||
        evt.key === "Enter" ||
        evt.key === "ArrowLeft" ||
        evt.key === "ArrowRight" ||
        evt.key === "a" || evt.key === "A" ||
        evt.key === "d" || evt.key === "D"
      ) {
        this[opt.key] = !this[opt.key];
        this._applySettings();
        this._saveSettings();
        return true;
      }
    }

    if (opt.type === "action" && opt.key === "back") {
      if (evt.key === " " || evt.key === "Enter") {
        this.close();
        if (this.onBack) this.onBack();
        return true;
      }
    }

    if (evt.key === "Escape" || evt.key === "p" || evt.key === "P") {
      this.close();
      if (this.onBack) this.onBack();
      return true;
    }

    return true; // consume all keys while settings is open
  }

  _applySettings() {
    // Volume
    if (this.soundManager) {
      this.soundManager.musicVolume = this.musicVolume / 100;
      this.soundManager.sfxVolume = this.sfxVolume / 100;
    }

    // High contrast: apply CSS filter to the canvas
    const canvasEl = document.querySelector("canvas");
    if (canvasEl) {
      canvasEl.style.filter = this.highContrast
        ? "contrast(1.6) saturate(1.4)"
        : "";
    }

    // Reduced motion: expose as global flag so parallax / animations can check
    window.reducedMotion = this.reducedMotion;
  }

  _saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({
          musicVolume: this.musicVolume,
          sfxVolume: this.sfxVolume,
          highContrast: this.highContrast,
          reducedMotion: this.reducedMotion,
        }),
      );
    } catch {
      // ignore
    }
  }

  _loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.musicVolume === "number") this.musicVolume = data.musicVolume;
      if (typeof data.sfxVolume === "number") this.sfxVolume = data.sfxVolume;
      if (typeof data.highContrast === "boolean") this.highContrast = data.highContrast;
      if (typeof data.reducedMotion === "boolean") this.reducedMotion = data.reducedMotion;
    } catch {
      // ignore
    }
  }

  draw() {
    if (!this.enabled) return;

    const viewW = this.pkg.view?.viewW ?? this.pkg.view?.w ?? 240;
    const viewH = this.pkg.view?.viewH ?? this.pkg.view?.h ?? 192;

    camera.off();
    push();

    // Dim overlay
    noStroke();
    fill(0, 180);
    rect(0, 0, viewW, viewH);

    // Title
    const title = "SETTINGS";
    const titleX = Math.round((viewW - title.length * this.GLYPH_W) / 2);
    let y = 20;
    this._drawOutlined(title, titleX, y, "#00e5ff");

    // Options
    y = 50;
    for (let i = 0; i < this.options.length; i++) {
      const opt = this.options[i];
      const isSelected = i === this.selected;
      const pointer = isSelected ? "> " : "  ";
      const color = isSelected ? "#ffdc00" : "#ffffff";

      if (opt.type === "slider") {
        const val = this[opt.key];
        const barLen = 10;
        const filled = Math.round(val / 10);
        const bar = "|".repeat(filled) + ".".repeat(barLen - filled);
        const label = `${pointer}${opt.label}`;
        const valLine = `  [${bar}] ${val}%`;
        const x1 = Math.round((viewW - label.length * this.GLYPH_W) / 2);
        const x2 = Math.round((viewW - valLine.length * this.GLYPH_W) / 2);
        this._drawOutlined(label, x1, y, color);
        y += 14;
        this._drawOutlined(valLine, x2, y, isSelected ? "#00ff7a" : "#aaaaaa");
        y += 18;
      } else if (opt.type === "toggle") {
        const val = this[opt.key] ? "ON" : "OFF";
        const label = `${pointer}${opt.label}: ${val}`;
        const x = Math.round((viewW - label.length * this.GLYPH_W) / 2);
        this._drawOutlined(label, x, y, color);
        y += 20;
      } else {
        const label = `${pointer}${opt.label}`;
        const x = Math.round((viewW - label.length * this.GLYPH_W) / 2);
        this._drawOutlined(label, x, y, color);
        y += 20;
      }
    }

    // Hint
    const hint = "LEFT/RIGHT TO ADJUST";
    const hintX = Math.round((viewW - hint.length * this.GLYPH_W) / 2);
    this._drawOutlined(hint, hintX, viewH - 22, "#888888");

    pop();
    camera.on();
    noTint();
  }

  _drawOutlined(str, x, y, fillHex) {
    tint("#000000");
    this._drawBitmap(str, x - 1, y);
    this._drawBitmap(str, x + 1, y);
    this._drawBitmap(str, x, y - 1);
    this._drawBitmap(str, x, y + 1);

    tint(fillHex);
    this._drawBitmap(str, x, y);

    noTint();
  }

  _drawBitmap(str, x, y) {
    const fontImg = this.assets?.fontImg;
    if (!fontImg) return;

    drawingContext.imageSmoothingEnabled = false;
    imageMode(CORNER);

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const idx = this.FONT_CHARS.indexOf(ch);
      if (idx === -1) continue;
      const sx = (idx % this.FONT_COLS) * this.CELL;
      const sy = Math.floor(idx / this.FONT_COLS) * this.CELL;
      image(
        fontImg,
        Math.round(x + i * this.GLYPH_W),
        Math.round(y),
        this.GLYPH_DRAW,
        this.GLYPH_DRAW,
        sx,
        sy,
        this.CELL,
        this.CELL,
      );
    }
  }
}
