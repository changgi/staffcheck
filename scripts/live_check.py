#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/staffcheck/ 에서 직접 눌러 확인한다.

사용법: python3 scripts/live_check.py [URL]
"""
from __future__ import annotations

import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")
OVER = """() => { const vw = window.innerWidth; let max = 0; const clipped = (el) => { let n = el.parentElement; while (n && n !== document.body) { const s = getComputedStyle(n); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') return true; n = n.parentElement; } return false; }; for (const el of document.body.querySelectorAll('*')) { const r = el.getBoundingClientRect(); if (r.width <= 0) continue; if (clipped(el)) continue; max = Math.max(max, r.right - vw); } return Math.round(max); }"""


def main() -> int:
    url = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/staffcheck/").rstrip("/") + "/"
    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)

        check("HTTP 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 53.4", page.inner_text("#score") == "53.4", page.inner_text("#score"))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("입력 상태", "기관 10곳" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("발견 18건", page.locator("#findings li").count() == 18, str(page.locator("#findings li").count()))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8)
        check("행 막대 10", page.locator("#row-chart .srow").count() == 10)
        check("표 10행", page.locator("#ident-table tbody tr").count() == 10)
        check("가장 약한 행 30.0", page.inner_text("#k-worst") == "30.0", page.inner_text("#k-worst"))
        check("정원 충족 4 / 10", page.inner_text("#k-filled") == "4 / 10", page.inner_text("#k-filled"))
        check("기록관 미설치 1", page.inner_text("#k-unit") == "1", page.inner_text("#k-unit"))
        page.click('.seg2[data-code="vacant"]')
        page.wait_for_timeout(200)
        check("정원·공석 필터 5행", page.locator("#ident-table tbody tr").count() == 5, str(page.locator("#ident-table tbody tr").count()))
        page.click('.seg2[data-code="all"]')
        page.click('.seg[data-sev="high"]')
        check("높음 필터 8건", page.locator("#findings li").count() == 8, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')
        with page.expect_download(timeout=20000) as dl:
            page.click("#export-csv")
        check("CSV 내려받기", dl.value.suggested_filename == "staffcheck-register.csv", dl.value.suggested_filename)
        with page.expect_download(timeout=20000) as dl2:
            page.click("#export-json")
        check("JSON 내려받기", dl2.value.suggested_filename == "staffcheck-report.json", dl2.value.suggested_filename)
        with page.expect_download(timeout=20000) as dl3:
            page.click("#export-txt")
        check("TXT 내려받기", dl3.value.suggested_filename == "staffcheck-report.txt", dl3.value.suggested_filename)
        page.fill("#opt-min", "3")
        page.dispatch_event("#opt-min", "change")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '47.0'", timeout=15000)
        check("기준선 3명 → 47.0", page.inner_text("#score") == "47.0", page.inner_text("#score"))
        page.fill("#opt-min", "1")
        page.dispatch_event("#opt-min", "change")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '53.4'", timeout=15000)
        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("채워진 표본 100.0", page.inner_text("#score") == "100.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+")
        check("지적 0건", page.locator("#findings .finding--empty").count() == 1)

        err2: list[str] = []
        page2 = ctx.new_page()
        page2.on("console", lambda m: err2.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: err2.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load")
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.001 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 53.4", page2.inner_text("#score") == "53.4", page2.inner_text("#score"))
        check("영문판 lang=en", page2.evaluate("document.documentElement.lang") == "en")
        check("영문판 콘솔 0", len(err2) == 0, "; ".join(err2[:2]))

        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1200)
        check("390px 넘침 0", mp.evaluate(OVER) <= 0, f"{mp.evaluate(OVER)}px")
        me = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mep = me.new_page()
        mep.goto(url + "?lang=en", wait_until="load")
        mep.wait_for_timeout(1500)
        check("영문 390px 넘침 0", mep.evaluate(OVER) <= 0, f"{mep.evaluate(OVER)}px")
        b.close()

    check("콘솔 오류 0", len([e for e in errors if "favicon" not in e.lower()]) == 0, "; ".join(errors[:3]))
    ok = sum(1 for _, passed, _ in results if passed)
    print(f"\n{ok}/{len(results)} 통과")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
