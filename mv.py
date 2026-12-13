
#!/usr/bin/env python3
"""Reorganize website into independent web and Go server projects."""

from __future__ import annotations

import argparse
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# Complete frontend project: source, assets, package manager,
# build tools, TypeScript, linting, formatting and editor config.
WEB_PATHS = [
    "src",
    "public",
    "index.html",
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "components.json",
    "vite.config.ts",
    "tsconfig.json",
    "tsconfig.app.json",
    "tsconfig.node.json",
    "eslint.config.js",
    ".prettierrc",
    ".prettierignore",
    "knip.config.ts",
    ".vscode",
    "netlify.toml",
]

def run_git_mv(source: Path, destination: Path) -> None:
    subprocess.run(
        ["git", "mv", str(source), str(destination)],
        cwd=ROOT,
        check=True,
    )

def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Apply the changes. Without this flag, only preview.",
    )
    args = parser.parse_args()

    web = ROOT / "web"
    server = ROOT / "server"
    deploy = ROOT / "deploy"

    if not (ROOT / ".git").exists():
        print("Error: run this script from a Git repository.")
        return 1

    if web.exists() and any(web.iterdir()):
        print("Error: web/ already exists and is not empty.")
        return 1

    if server.exists() and any(server.iterdir()):
        print("Error: server/ already exists and is not empty.")
        return 1

    if deploy.exists() and any(deploy.iterdir()):
        print("Error: deploy/ already exists and is not empty.")
        return 1

    moves = []
    for relative in WEB_PATHS:
        source = ROOT / relative
        if source.exists():
            destination = web / relative
            if destination.exists():
                print(f"Error: destination already exists: {destination}")
                return 1
            moves.append((source, destination))

    print("Frontend files to move:")
    for source, destination in moves:
        print(f"  {source.relative_to(ROOT)} -> {destination.relative_to(ROOT)}")

    print("\nDirectories to create:")
    print("  server/")
    print("  deploy/")

    print("\nRepository-level files remain in root:")
    for name in [
        ".github",
        ".gitignore",
        "LICENSE",
        "CHANGELOG.md",
        "cz.yaml",
    ]:
        if (ROOT / name).exists():
            print(f"  {name}")

    if not args.apply:
        print("\nPreview only. Run with --apply to execute.")
        return 0

    web.mkdir(exist_ok=True)
    server.mkdir(exist_ok=True)
    deploy.mkdir(exist_ok=True)

    try:
        for source, destination in moves:
            destination.parent.mkdir(parents=True, exist_ok=True)
            run_git_mv(source, destination)

        (server / ".gitkeep").touch()
        (deploy / ".gitkeep").touch()

    except subprocess.CalledProcessError as exc:
        print(f"\nGit operation failed: {exc}")
        print("Inspect git status and complete or revert the moves manually.")
        return 1

    print("\nReorganization completed.")
    print("\nNext steps:")
    print("  cd web && pnpm install")
    print("  cd ../server && go mod init <module-path>")

    return 0


if __name__ == "__main__":
    sys.exit(main())
