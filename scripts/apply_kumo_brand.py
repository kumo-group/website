#!/usr/bin/env python3
"""Apply Kumo branding to the website entry page.

Usage:
    python3 scripts/apply_kumo_brand.py --dry-run
    python3 scripts/apply_kumo_brand.py
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
INDEX = WEB / "index.html"

ASSETS = {
    "favicon": WEB / "public/images/kasdoor/brand/favicon.ico",
    "logo": WEB / "public/images/kasdoor/brand/kumo_logo.svg",
}

TITLE = "Kumo"
DESCRIPTION = "Kumo platform"


def replace_once(content: str, pattern: str, replacement: str, name: str) -> str:
    updated, count = re.subn(
        pattern,
        lambda _: replacement,
        content,
        count=1,
        flags=re.DOTALL,
    )
    if count != 1:
        raise RuntimeError(f"Cannot uniquely locate {name} in index.html")
    return updated


def apply_brand(content: str) -> str:
    # Replace all existing favicon declarations with one Kumo ICO declaration.
    content, count = re.subn(
        r"\s*<link\b(?=[^>]*\brel\s*=\s*['\"](?:icon|shortcut icon|apple-touch-icon)['\"])[^>]*>",
        "",
        content,
        flags=re.IGNORECASE,
    )

    favicon = (
        '    <link rel="icon" href="/images/kasdoor/brand/favicon.ico" sizes="any" />\n'
    )

    content = replace_once(
        content,
        r"(<head\b[^>]*>)",
        r"\1\n" + favicon,
        "head element",
    )

    # Update title.
    content = replace_once(
        content,
        r"<title>.*?</title>",
        f"<title>{TITLE}</title>",
        "title",
    )

    # Update or insert primary description.
    description_tag = (
        f'<meta name="description" content="{DESCRIPTION}" />'
    )
    if re.search(r'<meta\b[^>]*name=["\']description["\']', content, re.I):
        content = re.sub(
            r'<meta\b(?=[^>]*name=["\']description["\'])[^>]*>',
            description_tag,
            content,
            count=1,
            flags=re.I,
        )
    else:
        content = replace_once(
            content,
            r"(<title>.*?</title>)",
            r"\1\n    " + description_tag,
            "title",
        )

    # Remove obsolete Shadcn Admin social metadata.
    content = re.sub(
        r"\s*<!--\s*Open Graph / Facebook\s*-->.*?(?=<!--\s*font family\s*-->)",
        "\n",
        content,
        flags=re.DOTALL | re.IGNORECASE,
    )

    # Ensure language is not inherited from the template.
    content = re.sub(
        r'(<html\b[^>]*\blang=["\'])[^"\']+(["\'])',
        r"\1en\2",
        content,
        count=1,
        flags=re.IGNORECASE,
    )

    return content


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Show changes without writing files.",
    )
    args = parser.parse_args()

    if not INDEX.is_file():
        print(f"ERROR: website entry file not found: {INDEX}", file=sys.stderr)
        return 1

    missing = [str(path.relative_to(ROOT)) for path in ASSETS.values() if not path.is_file()]
    if missing:
        print("ERROR: required Kumo brand assets are missing:", file=sys.stderr)
        for path in missing:
            print(f"  - {path}", file=sys.stderr)
        return 1

    original = INDEX.read_text(encoding="utf-8")

    try:
        updated = apply_brand(original)
    except RuntimeError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1

    if updated == original:
        print("No changes needed.")
        return 0

    if args.dry_run:
        print("DRY RUN: web/index.html would be updated.")
        print("--- Changes ---")
        print(updated)
        return 0

    INDEX.write_text(updated, encoding="utf-8")
    print(f"Updated: {INDEX.relative_to(ROOT)}")
    print("Kumo branding applied.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())