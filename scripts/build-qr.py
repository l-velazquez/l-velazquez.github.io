# /// script
# requires-python = ">=3.10"
# dependencies = ["segno==1.6.6"]
# ///
"""Draw images/contact-qr.svg. Run from the repository root: uv run scripts/build-qr.py"""

from pathlib import Path

import segno

URL = "https://l-velazquez.com/contact"
INK, ACCENT, SKY = "#10243a", "#185d9b", "#84cafa"
QUIET = 4  # Blank modules around the code. Scanners need all four.
CLEAR = 7  # Modules left empty in the middle for the logo.

# Level Q can lose 25% of its data, enough to spare for the logo. Level H would
# need a denser grid, which is harder to scan from a distance.
matrix = [list(row) for row in segno.make(URL, error="q", micro=False, boost_error=False).matrix]
count = len(matrix)
size = count + 2 * QUIET
gap = (count - CLEAR) // 2
eyes = [(0, 0), (count - 7, 0), (0, count - 7)]


def dark(x, y):
    if not (0 <= x < count and 0 <= y < count):
        return False
    if any(ex <= x < ex + 7 and ey <= y < ey + 7 for ex, ey in eyes):
        return False
    if gap <= x < gap + CLEAR and gap <= y < gap + CLEAR:
        return False
    return bool(matrix[y][x])


def module(x, y):
    """One module, rounding only the corners that touch no neighbor."""
    up, right, down, left = dark(x, y - 1), dark(x + 1, y), dark(x, y + 1), dark(x - 1, y)
    path = f"M{x + QUIET + 0.5:g} {y + QUIET}"
    for joined, side, corner in (
        (up or right, "h.5", "a.5 .5 0 0 1 .5 .5"),
        (right or down, "v.5", "a.5 .5 0 0 1-.5 .5"),
        (down or left, "h-.5", "a.5 .5 0 0 1-.5-.5"),
        (left or up, "v-.5", "a.5 .5 0 0 1 .5-.5"),
    ):
        square = {"h.5": "h.5v.5", "v.5": "v.5h-.5", "h-.5": "h-.5v-.5", "v-.5": "v-.5h.5"}
        path += square[side] if joined else corner
    return path + "z"


modules = "".join(module(x, y) for y in range(count) for x in range(count) if dark(x, y))
# Keep the rings nearly square: some scanners miss rounder ones.
rings = "".join(
    f'<rect x="{x + QUIET + 0.5}" y="{y + QUIET + 0.5}" width="6" height="6" rx=".3"/>' for x, y in eyes
)
pupils = "".join(f'<rect x="{x + QUIET + 2}" y="{y + QUIET + 2}" width="3" height="3" rx=".9"/>' for x, y in eyes)
logo = QUIET + gap + 1
scale = (CLEAR - 2) / 32

Path("images/contact-qr.svg").write_text(
    f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size * 20}" height="{size * 20}">
  <title>{URL}</title>
  <path fill="#fff" d="M0 0h{size}v{size}H0z"/>
  <path fill="{INK}" d="{modules}"/>
  <g fill="none" stroke="{INK}">{rings}</g>
  <g fill="{ACCENT}">{pupils}</g>
  <g transform="translate({logo} {logo}) scale({scale:g})">
    <rect width="32" height="32" rx="7" fill="{SKY}"/>
    <path fill="{INK}" d="M5 5h5v17h14v5H5zM12 5h5l3 9 3-9h5l-6 15h-4z"/>
  </g>
</svg>
"""
)
