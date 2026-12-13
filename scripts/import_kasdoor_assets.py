
#!/usr/bin/env python3
"""Import reusable image assets from kasdoor/kasdoor into website."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote


REPO = "kasdoor/kasdoor"
REF = "main"
API = f"https://api.github.com/repos/{REPO}"

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUTPUT = ROOT / "web/public/images/kasdoor"

# Explicit allowlist: reusable Kumo branding and generic UI illustrations.
ASSETS = {
    "brand": [
        "web/public/brand/favicon.ico",
        "web/public/brand/favicon.png",
        "web/public/brand/favicon_w.png",
        "web/public/brand/kumo_logo.svg",
        "web/public/brand/logo.png",
        "web/public/brand/logo192.png",
        "web/public/brand/logo512.png",
        "web/public/images/kumo_logo_d1185x256.png",
        "web/public/images/kumo_logo_k1185x256.png",
    ],
    "illustrations": [
        "web/public/img/admin.webp",
        "web/public/images/applications.png",
        "web/public/images/organizations.png",
        "web/public/images/providers.png",
        "web/public/images/users.png",
        "web/public/images/mfa_radius.png",
        "web/public/images/photo.jpg",
    ],
    "ui": [
        "web/public/img/avatar.png",
        "web/public/images/avatar.png",
        "web/public/images/no_portrait.png",
        "web/public/images/captcha_default.png",
        "web/public/images/email_default.png",
    ],
}


def request(url: str) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "kumo-website-asset-importer",
            "Accept": "application/vnd.github+json",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as response:
        return response.read()


def get_tree(ref: str) -> dict:
    url = f"{API}/git/trees/{quote(ref, safe='')}?recursive=1"
    data = json.loads(request(url))

    if data.get("truncated"):
        raise RuntimeError("GitHub tree response was truncated")

    return {
        item["path"]: item
        for item in data.get("tree", [])
        if item.get("type") == "blob"
    }


def git_blob_sha(data: bytes) -> str:
    header = f"blob {len(data)}\0".encode()
    return hashlib.sha1(header + data).hexdigest()


def output_path(category: str, source: str, output: Path) -> Path:
    filename = Path(source).name
    return output / category / filename


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Import selected Kasdoor assets into Kumo website."
    )
    parser.add_argument("--ref", default=REF, help="Git branch or tag")
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help="Asset destination directory",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Only list assets without downloading",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Overwrite existing files",
    )
    args = parser.parse_args()

    print(f"Repository: {REPO}")
    print(f"Reference:  {args.ref}")
    print(f"Output:     {args.output}")
    print()

    tree = get_tree(args.ref)
    manifest = []

    selected = [
        (category, source)
        for category, sources in ASSETS.items()
        for source in sources
    ]

    for category, source in selected:
        entry = tree.get(source)

        if not entry:
            print(f"[MISSING] {source}")
            continue

        destination = output_path(category, source, args.output)

        record = {
            "category": category,
            "source": source,
            "destination": str(destination.relative_to(args.output)),
            "source_url": (
                f"https://github.com/{REPO}/blob/{args.ref}/{source}"
            ),
            "sha": entry["sha"],
            "size": entry["size"],
            "status": "pending",
        }

        manifest.append(record)

        if args.dry_run:
            print(f"[PLAN] {category}/{destination.name} "
                  f"({entry['size']:,} bytes)")
            continue

        if destination.exists() and not args.force:
            print(f"[SKIP] {destination.relative_to(args.output)}")
            record["status"] = "existing"
            continue

        raw_url = (
            f"https://raw.githubusercontent.com/"
            f"{REPO}/{quote(args.ref, safe='')}/{quote(source, safe='/')}"
        )

        try:
            data = request(raw_url)

            actual_sha = git_blob_sha(data)
            if actual_sha != entry["sha"]:
                raise RuntimeError(
                    f"SHA mismatch: expected {entry['sha']}, "
                    f"got {actual_sha}"
                )

            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(data)

            record["status"] = "downloaded"
            print(f"[OK] {record['destination']}")

        except Exception as exc:
            record["status"] = "failed"
            record["error"] = str(exc)
            print(f"[ERROR] {source}: {exc}", file=sys.stderr)

    if args.dry_run:
        print(f"\n{len(manifest)} assets selected.")
        return 0

    args.output.mkdir(parents=True, exist_ok=True)

    # Preserve the upstream license.
    license_data = request(
        f"https://raw.githubusercontent.com/{REPO}/"
        f"{quote(args.ref, safe='')}/LICENSE"
    )
    (args.output / "LICENSE").write_bytes(license_data)

    metadata = {
        "repository": f"https://github.com/{REPO}",
        "ref": args.ref,
        "license": "Apache-2.0",
        "imported_at": datetime.now(timezone.utc).isoformat(),
        "assets": manifest,
    }

    (args.output / "manifest.json").write_text(
        json.dumps(metadata, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    success = sum(x["status"] in ("downloaded", "existing")
                  for x in manifest)
    failed = sum(x["status"] == "failed" for x in manifest)

    print("\nImport completed.")
    print(f"Assets: {len(manifest)}")
    print(f"Available: {success}")
    print(f"Failed: {failed}")
    print(f"Destination: {args.output}")

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
