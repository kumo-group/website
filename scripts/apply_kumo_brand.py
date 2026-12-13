#!/usr/bin/env python3
"""Replace the sidebar's active team icon with the Kumo brand logo."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

TARGET = ROOT / "web/src/components/layout/team-switcher.tsx"
ASSET = ROOT / "web/public/images/kasdoor/brand/kumo_logo.svg"

OLD = """              <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                <activeTeam.logo className='size-4' />
              </div>"""

NEW = """              <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                <img
                  src='/images/kasdoor/brand/kumo_logo.svg'
                  alt='Kumo'
                  className='size-6 object-contain'
                />
              </div>"""


def main():
    if not TARGET.is_file():
        raise SystemExit(f"Target file not found: {TARGET}")

    if not ASSET.is_file():
        raise SystemExit(f"Kumo logo not found: {ASSET}")

    content = TARGET.read_text(encoding="utf-8")

    if NEW in content:
        print("Already applied. No changes needed.")
        return

    count = content.count(OLD)
    if count != 1:
        raise SystemExit(
            f"Expected exactly one sidebar logo block, found {count}. "
            "File was not modified."
        )

    TARGET.write_text(
        content.replace(OLD, NEW, 1),
        encoding="utf-8",
    )

    print("Kumo sidebar logo applied.")
    print(f"Updated: {TARGET}")


if __name__ == "__main__":
    main()