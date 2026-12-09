#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Staffcheck 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (238, 241, 244)
CARD = (251, 252, 254)
INK = (17, 24, 32)
INK2 = (27, 37, 48)
MUT = (70, 82, 94)
FAINT = (86, 99, 112)
RULE = (203, 213, 222)
TEAL = (31, 63, 77)
RUST = (139, 63, 42)
OK = (47, 90, 74)
CREAM = (223, 235, 239)
GRID = (228, 233, 238)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Staffcheck">\n'
    '<rect width="64" height="64" rx="13" fill="#1f3f4d"/>\n'
    '<rect x="12" y="12" width="20" height="26" rx="3" fill="#dfebef"/>\n'
    '<path d="M17 20h10M17 26h10M17 32h6" stroke="#1f3f4d" stroke-width="2.2" stroke-linecap="round"/>\n'
    '<circle cx="42" cy="26" r="7" fill="#8a3b2a"/>\n'
    '<path d="M31 47c0-6 5-10 11-10s11 4 11 10z" fill="#8a3b2a"/>\n'
    '</svg>\n'
)


def mark(d, x, y, s, teal, cream, rust):
    """문서 + 사람 — ‘자리에 사람이 있는가’의 표식."""
    d.rounded_rectangle([x, y, x + 20 * s, y + 26 * s], radius=max(1, int(3 * s)), fill=cream)
    for i, w in enumerate((10, 10, 6)):
        d.line([x + 5 * s, y + (8 + i * 6) * s, x + (5 + w) * s, y + (8 + i * 6) * s], fill=teal, width=max(1, int(2.2 * s)))
    cx, cy = x + 30 * s, y + 14 * s
    d.ellipse([cx - 7 * s, cy - 7 * s, cx + 7 * s, cy + 7 * s], fill=rust)
    d.rounded_rectangle([cx - 11 * s, cy + 9 * s, cx + 11 * s, cy + 26 * s], radius=max(1, int(6 * s)), fill=rust)


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        s = size / 64
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=TEAL)
        mark(d, 12 * s, 12 * s, s * 0.78, TEAL, CREAM, RUST)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=GRID, width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=GRID, width=1)
    d.rectangle([0, 0, W, 10], fill=TEAL)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=TEAL)
    mark(d, 70, 66, 0.68, TEAL, CREAM, RUST)
    d.text((136, 50), "Staffcheck", font=serif_b(40), fill=INK)
    d.text((138, 106), "전문요원 배치 점검 · records specialist posting", font=sans(17), fill=MUT)

    d.text((64, 172), "그 기록관,", font=serif_b(52), fill=INK)
    d.text((64, 238), "사람이 있는가", font=serif_b(46), fill=INK)
    d.text((64, 334), "전문요원 0명 · 14개월 공석 · 이름만 기록관인 업무분장.", font=sans(21), fill=INK2)
    d.text((64, 370), "배치·정원·대행·교육을 여덟 신호로 봅니다.", font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 122, 1146, 520], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 146), "표본 · 한빛시청 권역 10개 기관", font=sans_b(17), fill=INK)
    d.rounded_rectangle([770, 182, 846, 260], radius=12, fill=(245, 227, 220), outline=RUST, width=2)
    d.text((798, 198), "D", font=serif_b(40), fill=RUST)
    d.text((866, 190), "53.4", font=serif_b(50), fill=TEAL)
    d.text((1006, 218), "/ 100", font=mono(21), fill=FAINT)

    rows = [
        ("한빛시청 본청 기록관", "정원 1 · 현원 0 — 14개월 공석", "전문요원 없음", False),
        ("한빛시설관리공단", "정원 1 · 현원 1 — 전담 · 등록", "정상", True),
        ("한빛보건소", "기록관 미설치 — 민원 겸임", "기록관 없음", False),
    ]
    y = 288
    for name, line, tag, ok in rows:
        d.rounded_rectangle([770, y, 1118, y + 56], radius=9, fill=(240, 243, 246), outline=RULE)
        d.ellipse([782, y + 16, 806, y + 40], fill=CREAM if ok else (245, 227, 220))
        d.text((789, y + 20), name[0], font=sans_b(13), fill=(OK if ok else RUST))
        d.text((814, y + 10), name, font=sans_b(14), fill=INK)
        d.text((814, y + 32), line, font=sans(11), fill=MUT)
        d.text((1006, y + 20), tag, font=sans_b(11), fill=(OK if ok else RUST))
        y += 64
    d.text((770, 484), "기관 10곳 · 지적 18건 · 전송 0", font=sans(15), fill=MUT)
    d.text((64, 540), "changgi.github.io/staffcheck · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
