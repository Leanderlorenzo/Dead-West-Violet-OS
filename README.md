# Dead West for VioletOS

A standalone AArch64 build of Dead West for the VioletOS phone and Violet Agent emulator. The game runs offline, including combat, the weapon rack and all three lighting modes.

**The lamps stay on.** This edition removes the shared power cut that used to shrink the rider’s field of view for five seconds every 32 seconds. The ordinary night palette, local bulb flicker, fire and muzzle flashes remain.

## Install

[Download the latest release](https://github.com/Leanderlorenzo/Dead-West-Violet-OS/releases/latest). Install `dead-west.vbdl` using Violet Agent. For the single-file version use `dead-west-aarch64.elf`. Both contain the same executable. If an older ride is still running, close it before launching the updated tile.

## Display

On the VioletOS Fogona, the game draws behind the clock and battery. Controls stay below the top 72 pixels. The stock Violet Agent 1.4.9 emulator draws its own opaque bar over this area. In the emulator, select **Settings → Display → Dark appearance** to give it a dark background.

## Playing

Choose Dusk, Night or Nightmare and press **Ride Out**. Drag to move and release to fire. Tap the gun name to change weapons or use the pause menu. Pick an upgrade after clearing a wave.

## Source

The Rust simulation and actor renderer come from the browser edition in `originals/dead-west`. The portable web package uses substitute lettering and menu artwork. The matching illustrated web edition supplied `veil.webp`, `ridge.webp`, `chalk.png`, `buttons.webp` and `lettering.js` in `originals/edition`. Native adaptations live in `src`. The archived web edition retains its original lighting.

## Build on Apple silicon

Install Violet Agent 1.4.8 with the bundled toolchain, Python 3 and the macOS command line tools. Set VIOLET_AGENT_APP if the app is installed outside /Applications/Violet Agent.app.

    sh rebuild.sh

The script builds the browser game's Rust simulation and actor renderer for AArch64, links the native C renderer, the embedded game scripts and sound bank, checks the ELF and writes dist/dead-west-aarch64.elf and dist/dead-west.vbdl.

## Editing

The build folder includes the prepared game scripts, textures, timing and audio so the default build is offline. The web source in originals/dead-west is preserved. src/native.py uses its tools/actors.sh and regenerates the bindings during every build. The original source uses the internal directory name highmoon for shared Rust code.

For changes to the JavaScript game or the rendering adapters, use Node with esbuild 0.25.12 and run the following from this directory.

    export GAMES="$PWD/originals"
    node src/west.cjs
    sh rebuild.sh

To regenerate art and sound as well, install Chrome, Playwright 1.60.0, ffmpeg and Pillow. Run node src/west.cjs --assets followed by python3 art.py west before rebuilding. No gameplay footage is embedded. To capture the matching reference screens in Chrome, run node src/west.cjs --reference, then run node compare.cjs.

## Tests

After building, run `python3 tests/check_lights.py` to check that the native bridge uses the new lighting policy. The timing build also executes `tests/steady-light.h` at startup. It verifies 11,521 samples across 96 seconds, checks nearby lamps and tests independent flicker.

The splatter test checks that skipping empty space in rotated sprites never skips a visible bilinear sample.

    clang -O2 -fsanitize=address,undefined tests/check_stamps.c -o build/check-stamps
    build/check-stamps

## Measuring frame delivery

The packaged build contains no performance logger. For a timed build, use `WEST_PROFILE=1 WEST_METER=1 sh rebuild.sh`. Install build/profile/dead-west.vbdl. Each WR line contains six groups of 12 gameplay frame intervals. Each group has 6 hexadecimal digits for the elapsed microseconds, 4 for the longest interval in units of 10 microseconds and 1 for the number over 20 milliseconds. Intervals are sampled after successful screen submissions. The count excludes menus. This measures the game’s output and does not measure physical panel refresh. Swiping Home closes a diagnostic build. The release pauses normally.

On a USB-connected VioletOS Fogona, the 1.2.1 timing build averaged 34.55 FPS across 576 Night combat intervals at 720 × 1600. The longest interval was 67.93 ms. The run included on-device screen captures. Enemy spawns and combat vary between rides. The game still falls short of 60 FPS.

Two separate tests isolated the slowdowns caused by spreading fire and the five-second drink effect. Fire now redraws the affected rows individually. The drink effect tilts the completed scene once, leaving the controls steady. Hits use a parallel color pass.

| Fogona replay | 1.2.0 | With the fire and sway changes |
| --- | ---: | ---: |
| Fire, longest frame across 288 frames | 238.20 ms | 66.55 ms |
| Drink, average across 168 frames | 172.44 ms | 36.83 ms |

These development measurements preceded the final hit tint change. Both runs used seed 1932 and four simulation ticks per frame. The first equipped the flamethrower. The second equipped the Tommy Gun and triggered the drink at one second. Times cover the start of simulation through screen submission, excluding idle time. They measure work per frame separately from the normal gameplay FPS test.

To check for a regression to a doubled playfield, use an unscaled 720 × 1600 gameplay capture from the emulator with Pillow installed.

    python3 tests/check_resolution.py gameplay.png

The phone USB capture tool returns 360 × 800 images. To check for an empty status strip in Night mode, use captures from the handset.

    python3 tests/check_edge.py title.png combat.png upgrade.png

## Differences and credits

The game uses the web engine’s 120 Hz simulation. The game renders at 720 × 1600. The extra rows above the controls show more of the scene at the original camera scale. The renderer uses the original Rust pen strokes for actors, preserves the browser camera and applies reduced film grain at display resolution. The brush lettering, title illustrations and normal and pressed button ink come from the illustrated browser game. QuickJS runs the adapted scripts on the main thread. Native helpers draw terrain, lighting and a snapshot of the hunter in parallel. Under load, the renderer can reuse a recent enemy drawing for one extra frame while updating its position. The rider and shooting continue to update independently. The native mixer uses mono samples. Rendering and sound may differ from the desktop browser.

QuickJS 2025-09-13, PlutoVG 1.2.0 and zlib 1.3.1 are included with their license files in vendor. This port adapts QuickJS for the single-threaded runtime and modifies PlutoVG texture sampling. The Violet Agent toolchain is installed separately.
