
#!/usr/bin/env python3

from pathlib import Path
import hashlib

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "web" / "public"
SCAN_ROOTS = [
    ROOT / "web" / "src",
    ROOT / "web" / "index.html",
]

TEXT_SUFFIXES = {
    ".tsx", ".ts", ".jsx", ".js", ".html",
    ".css", ".scss", ".json", ".svg", ".md",
}

KEYWORDS = (
    "logo",
    "favicon",
    "brand",
    "kumo",
    "title",
    "applicationName",
)


def digest(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:12]


def main():
    if not PUBLIC.is_dir():
        raise SystemExit(f"Not found: {PUBLIC}")

    assets = sorted(p for p in PUBLIC.rglob("*") if p.is_file())

    print("=== PUBLIC ASSETS ===")
    for path in assets:
        rel = path.relative_to(ROOT)
        print(
            f"{rel} | {path.stat().st_size} bytes | sha256:{digest(path)}"
        )

    print("\n=== BRAND REFERENCES ===")

    for root in SCAN_ROOTS:
        files = [root] if root.is_file() else (
            sorted(root.rglob("*")) if root.is_dir() else []
        )

        for path in files:
            if not path.is_file() or path.suffix.lower() not in TEXT_SUFFIXES:
                continue

            try:
                lines = path.read_text(encoding="utf-8").splitlines()
            except (UnicodeDecodeError, OSError):
                continue

            for number, line in enumerate(lines, 1):
                if any(word in line.lower() for word in KEYWORDS):
                    print(
                        f"{path.relative_to(ROOT)}:{number}: {line.strip()}"
                    )


if __name__ == "__main__":
    main()
