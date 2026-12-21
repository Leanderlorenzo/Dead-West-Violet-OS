"""Detect the old doubled gameplay surface in an unscaled emulator capture."""
import argparse
from pathlib import Path
from PIL import Image


def check(path):
    with Image.open(path) as screenshot:
        if screenshot.size != (720, 1600):
            raise SystemExit(f"{path} needs to be a 720 by 1600 Violet capture")
        frame = screenshot.convert("RGB")
    # Skip the system bar, controls, and menus. At the previous size every
    # aligned 2 by 2 square in the field had four identical samples.
    pixels = frame.load()
    equal = sum(
        pixels[x, y] == pixels[x + 1, y] == pixels[x, y + 1] == pixels[x + 1, y + 1]
        for y in range(300, 1300, 2)
        for x in range(0, 720, 2)
    )
    fraction = equal / (360 * 500)
    print(f"{path.name} has {fraction:.3%} uniform 2 by 2 blocks in the playfield")
    if fraction > 0.50:
        raise SystemExit("Check that gameplay is rendered at full size")


if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("frames", type=Path, nargs="+")
    for frame in args.parse_args().frames:
        check(frame)
