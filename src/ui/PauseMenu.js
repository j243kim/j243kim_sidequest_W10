// src/ui/PauseMenu.js
// Pause menu overlay (VIEW/UI layer).
//
// Responsibilities:
// - Show/hide on Escape/P key
// - Provide menu options: Resume, Save, Load, Settings, Restart
// - Navigate with arrow keys, select with Enter/Space
// - Delegates actions to callbacks provided by main.js

export class PauseMenu {
  constructor(pkg, assets) {
    this.pkg = pkg;
    this.assets = assets;

    this.FONT_COLS = pkg.tuning?.hud?.font?.cols ?? pkg.tuning?.hud?.fontCols ?? 19;
    this.CELL = pkg.tuning?.hud?.font?.cell ?? pkg.tuning?.hud?.cell ?? 30;
    this.FONT_SCALE = pkg.tuning?.hud?.font?.scale ?? pkg.tuning?.hud?.fontScale ?? 1 / 3;
    this.GLYPH_W = 8;
    this.GLYPH_DRAW = 10;

    this.FONT_CHARS =
      pkg.tuning?.hud?.fontChars ??
      " !\"#$%&'()*+,-./0123456789:;<=>?@" +
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`" +
        "abcdefghijklmnopqrstuvwxyz{|}~";

    this.enabled = false;
    this.options = [
      { label: "RESUME", action: "resume" },
      { label: "SAVE GAME", action: "save" },
      { label: "LOAD GAME", action: "load" },
      { label: "SETTINGS", action: "settings" },
      { label: "RESTART", action: "restart" },
    ];
    this.selected = 0;

    // Flash feedback when save/load succeeds
    this._flashMsg = null;
    this._flashTimer = 0;

    // Callbacks set by main.js
    this.onAction = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    this.selected = 0;
    this._flashMsg = null;
    this._flashTimer = 0;
  }

  open() {
    this.enabled = true;
    this.selected = 0;
    this._flashMsg = null;
    this._flashTimer = 0;
  }

  close() {
    this.enabled = false;
    this._flashMsg = null;
    this._flashTimer = 0;
  }

  showFlash(msg) {
    this._flashMsg = msg;
    this._flashTimer = 90; // ~1.5 sec at 60fps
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
    if (evt.key === " " || evt.key === "Enter") {
      const action = this.options[this.selected].action;
      if (this.onAction) this.onAction(action);
      return true;
    }
    if (evt.key === "Escape" || evt.key === "p" || evt.key === "P") {
      if (this.onAction) this.onAction("resume");
      return true;
    }
    return true; // consume all keys while pause menu is open
  }

  draw() {
    if (!this.enabled) return;

    const viewW = this.pkg.view?.viewW ?? this.pkg.view?.w ?? 240;
    const viewH = this.pkg.view?.viewH ?? this.pkg.view?.h ?? 192;

    camera.off();
    push();

    // Dim overlay
    noStroke();
    fill(0, 160);
    rect(0, 0, viewW, viewH);

    // Title
    const title = "PAUSED";
    const titleX = Math.round((viewW - title.length * this.GLYPH_W) / 2);
    let y = 30;
    this._drawOutlined(title, titleX, y, "#00e5ff");

    // Menu options
    y = 62;
    for (let i = 0; i < this.options.length; i++) {
      const opt = this.options[i];
      const label = i === this.selected ? `> ${opt.label}` : `  ${opt.label}`;
      const color = i === this.selected ? "#ffdc00" : "#ffffff";
      const x = Math.round((viewW - label.length * this.GLYPH_W) / 2);
      this._drawOutlined(label, x, y, color);
      y += 20;
    }

    // Controls hint
    y = viewH - 22;
    const hint = "UP/DOWN + ENTER";
    const hintX = Math.round((viewW - hint.length * this.GLYPH_W) / 2);
    this._drawOutlined(hint, hintX, y, "#888888");

    // Flash message (save/load feedback)
    if (this._flashTimer > 0 && this._flashMsg) {
      this._flashTimer--;
      const flashX = Math.round((viewW - this._flashMsg.length * this.GLYPH_W) / 2);
      const flashY = viewH - 40;
      const alpha = this._flashTimer > 30 ? 1 : this._flashTimer / 30;
      if (alpha > 0.3) {
        this._drawOutlined(this._flashMsg, flashX, flashY, "#00ff7a");
      }
    }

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
