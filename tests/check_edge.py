"""Check Night frames captured over USB on a VioletOS Fogona."""
import argparse
from pathlib import Path

from PIL import Image, ImageStat


def check(path):
    with Image.open(path) as screenshot:
        if screenshot.size != (360, 800):
            raise SystemExit(f"{path} must be an unscaled Fogona USB capture")
        # The phone returns a half-size image. Sample inside the top 36
        # rows, between the USB badge and radio icons. Art has texture
        # here even in the dark sky and on the upgrade screen.
        band = screenshot.convert("L").crop((150, 4, 250, 32))
    contrast = ImageStat.Stat(band).stddev[0]
    print(f"{path.name} top band luminance deviation {contrast:.2f}")
    if contrast < 1:
        raise SystemExit("The status band is flat. Check the game renders from row zero.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("frames", type=Path, nargs="+")
    for frame in parser.parse_args().frames:
        check(frame)
