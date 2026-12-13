
#!/usr/bin/env python3

from __future__ import annotations

import argparse
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FEATURES = ROOT / "web" / "src" / "features"

IMPORTS = {
    "@/components/layout/header": {"Header"},
    "@/components/search": {"Search"},
    "@/components/theme-switch": {"ThemeSwitch"},
    "@/components/config-drawer": {"ConfigDrawer"},
    "@/components/profile-dropdown": {"ProfileDropdown"},
}


def remove_header(source: str, path: Path) -> tuple[str, int]:
    pattern = re.compile(
        r"(?m)^[ \t]*<Header\b[^>]*>.*?^[ \t]*</Header>[ \t]*(?:\n|$)",
        re.DOTALL,
    )

    updated, count = pattern.subn("", source)

    if re.search(r"</?Header\b", updated):
        raise RuntimeError(f"{path}: unsupported or unpaired Header JSX")

    return updated, count


def remove_unused_imports(source: str) -> tuple[str, list[str]]:
    removed = []

    for module, candidates in IMPORTS.items():
        pattern = re.compile(
            rf"(?m)^[ \t]*import\s*\{{([^}}]*)\}}\s*from\s*"
            rf"(['\"]){re.escape(module)}\2\s*;?[ \t]*(?:\n|$)"
        )

        def replace(match: re.Match[str]) -> str:
            specs = [
                item.strip()
                for item in match.group(1).split(",")
                if item.strip()
            ]

            kept = []

            for spec in specs:
                imported, _, alias = spec.partition(" as ")
                imported = imported.strip()
                local_name = alias.strip() if alias else imported

                if imported not in candidates:
                    kept.append(spec)
                    continue

                # The import is removed only if no usage remains.
                if re.search(rf"\b{re.escape(local_name)}\b", source_without_import):
                    kept.append(spec)
                else:
                    removed.append(local_name)

            if not kept:
                return ""

            return f"import {{ {', '.join(kept)} }} from '{module}'\n"

        # Exclude the import statement itself when checking references.
        source_without_import = pattern.sub("", source, count=1)
        source = pattern.sub(replace, source, count=1)

    return source, removed


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    if not FEATURES.is_dir():
        raise SystemExit(f"Feature directory not found: {FEATURES}")

    changes = []

    # First calculate and validate every change. Do not partially modify files.
    for path in sorted(FEATURES.rglob("*.tsx")):
        original = path.read_text(encoding="utf-8")

        updated, count = remove_header(original, path)

        if count == 0:
            continue

        updated, removed_imports = remove_unused_imports(updated)
        updated = re.sub(r"\n{3,}", "\n\n", updated)

        changes.append((path, original, updated, count, removed_imports))

    for path, original, updated, count, removed_imports in changes:
        print(f"{'[CHECK]' if args.check else '[EDIT]'} {path.relative_to(ROOT)}")
        print(f"        Header blocks: {count}")
        if removed_imports:
            print(f"        Removed imports: {', '.join(removed_imports)}")

        if not args.check and updated != original:
            path.write_text(updated, encoding="utf-8")

    print()
    print(f"Files: {len(changes)}")
    print(f"Headers removed: {sum(item[3] for item in changes)}")
    print("No files modified." if args.check else "Done.")


if __name__ == "__main__":
    main()
