# Fox's Forest Adventure - Week 10 Side Quest

## Group Members

- **Name:** Jimin Kim
- **WatID:** j243kim
- **Student Number:** 21062367

## Description

Fox's Forest Adventure is a pixel-art platformer built with p5.js and p5play, inspired by Portal's theme of polished systems and hidden depth. The player controls a fox navigating a forest level, attacking boars, collecting leaves, and racing for a fast completion time. This week's focus was on polishing the existing sketch with finishing touches: a full game flow across multiple pages (title menu, gameplay, win/lose screens), a functional pause/play system with save and load, and a HUD displaying score and health.

**Bonus:** A settings and accessibility menu was implemented, accessible from the pause menu. It includes adjustable music and SFX volume sliders, a high contrast toggle (increases contrast and saturation via CSS filter), and a reduced motion toggle (disables parallax scrolling). All settings persist across sessions via localStorage.

## Setup and Interaction Instructions

1. Open the game via the GitHub Pages link or open `index.html` in Google Chrome.
2. On the **title screen**, use arrow keys or WASD to move the fox, and press Space to attack the falling "ADVENTURE" letters. Destroy all letters to begin the game.
3. **Gameplay controls:**
   - **Move:** Arrow keys or WASD
   - **Jump:** W or Up arrow
   - **Attack:** Space
   - **Pause:** Escape or P
4. **Pause menu** (press Escape/P during gameplay):
   - Navigate with Up/Down arrows, select with Enter/Space
   - **Resume** - return to gameplay
   - **Save Game** - saves progress to browser localStorage
   - **Load Game** - restores a previously saved game
   - **Settings** - opens the accessibility/settings menu
   - **Restart** - restart the level from the beginning
5. **Settings menu** (from pause menu):
   - Adjust **Music Volume** and **SFX Volume** with Left/Right arrows
   - Toggle **High Contrast** and **Reduced Motion** with Enter/Space
   - Press Escape or select Back to return to the pause menu
6. Collect all leaves to win. Avoid boars and fire pits.
7. On the **win screen**, press E to enter initials for the high score table, or R to restart.
8. On the **lose screen**, press R to restart.

## Iteration Notes

### Post-Playtest
1. Added a dedicated pause menu (Escape/P) instead of relying solely on the debug menu toggle, making pause/resume more intuitive for players.
2. Implemented save/load functionality so players can preserve progress mid-level rather than restarting from scratch every time.
3. Added an accessibility settings menu with volume controls, high contrast mode, and reduced motion toggle to improve the experience for different player needs.

### Post-Showcase
1. Could add more granular save data (e.g., saving boar states and individual entity positions) for a more complete game state restoration.
2. Could implement keyboard remapping in the settings menu for greater accessibility.

## Assets

All assets are attributed in `index.html` comments. Sources:

- **Background layers:** Oak Woods tileset by Brullov [1]
- **Fox and Boar sprites:** Mini FF Animals by Lyaseek [2]
- **Leaf sprites:** 2D Pixel Art Leaf Elemental by Elthen [3]
- **Fire sprites:** Fire Animation Pixel Art by CaptainSkolot [4]
- **Tiles:** Oak Woods tileset by Brullov [1]
- **Bitmap font:** Font2Bitmap by stmn [5]
- **Music:** Cozy Tunes by PizzaDoggy [6]
- **Sound effects:** Brackeys Platformer Bundle [7], 8-bit/16-bit SFX Pack by JDWasabi [8]
- **Libraries:** p5.js [9], p5play v3 [10], Planck.js [11]

## References

1. Brullov. Oak Woods. itch.io. Retrieved from https://brullov.itch.io/oak-woods
2. Lyaseek. Mini FF Animals. itch.io. Retrieved from https://lyaseek.itch.io/miniffanimals
3. Elthen. 2D Pixel Art Leaf Elemental Sprites. itch.io. Retrieved from https://elthen.itch.io/2d-pixel-art-leaf-elemental-sprites
4. CaptainSkolot. 9 Fire Animation Pixel Art. itch.io. Retrieved from https://captainskolot.itch.io/9-fire-animation-pixelart-pixel-art-sprite-fire-spells-pack-rpg
5. stmn. Font2Bitmap. itch.io. Retrieved from https://stmn.itch.io/font2bitmap
6. PizzaDoggy. Cozy Tunes. itch.io. Retrieved from https://pizzadoggy.itch.io/cozy-tunes
7. Brackeys Games. Brackeys Platformer Bundle. itch.io. Retrieved from https://brackeysgames.itch.io/brackeys-platformer-bundle
8. JDWasabi. 8-bit 16-bit Sound Effects Pack. itch.io. Retrieved from https://jdwasabi.itch.io/8-bit-16-bit-sound-effects-pack
9. p5.js. The Processing Foundation. Retrieved from https://p5js.org/
10. p5play v3. Retrieved from https://p5play.org/
11. Shakiba, A. Planck.js. GitHub. Retrieved from https://github.com/shakiba/planck.js
