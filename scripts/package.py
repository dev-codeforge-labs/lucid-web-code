#!/usr/bin/env python3
"""LucidWebCode packaging script.

Creates browser-store-ready packages from dist/chrome and dist/firefox.
Always writes ZIP entries with forward slashes (required by Firefox's
libjar; PowerShell's CreateFromDirectory writes backslashes and produces
an XPI Firefox cannot read).
"""

import os
import sys
import zipfile

VERSION = "1.0.0"
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")

# Files that must not ship inside the packages (build-time only)
EXCLUDE = {"manifest.chrome.json", "manifest.firefox.json"}


def make_package(source_dir, out_path):
    if os.path.exists(out_path):
        try:
            os.remove(out_path)
        except PermissionError:
            # File locked (e.g. Firefox has the XPI loaded as a temporary
            # add-on). Write next to it instead of failing the build.
            base, ext = os.path.splitext(out_path)
            out_path = f"{base}.new{ext}"
            print(f"  WARNING: original file is locked (in use by the browser).")
            print(f"  Writing to {os.path.basename(out_path)} instead.")
            if os.path.exists(out_path):
                os.remove(out_path)

    count = 0
    with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:
        for root, _dirs, files in os.walk(source_dir):
            for name in files:
                if name in EXCLUDE:
                    continue
                file_path = os.path.join(root, name)
                arcname = os.path.relpath(file_path, source_dir).replace(os.sep, "/")
                zf.write(file_path, arcname)
                count += 1
    return count, out_path


def verify_package(out_path):
    """Fail the build if any entry uses backslashes or manifest is missing."""
    with zipfile.ZipFile(out_path) as zf:
        names = zf.namelist()
        bad = [n for n in names if "\\" in n]
        if bad:
            print(f"  ERROR: {len(bad)} entries with backslashes in {out_path}")
            return False
        if "manifest.json" not in names:
            print(f"  ERROR: manifest.json missing at root of {out_path}")
            return False
        if "_locales/en/messages.json" not in names:
            print(f"  ERROR: _locales/en/messages.json missing in {out_path}")
            return False
    return True


def main():
    ok = True
    targets = [
        ("chrome", f"lucidwebcode-chrome-{VERSION}.zip"),
        ("firefox", f"lucidwebcode-firefox-{VERSION}.xpi"),
    ]
    for src_name, out_name in targets:
        source_dir = os.path.join(DIST, src_name)
        out_path = os.path.join(DIST, out_name)
        if not os.path.isdir(source_dir):
            print(f"ERROR: source directory not found: {source_dir}")
            sys.exit(1)
        count, final_path = make_package(source_dir, out_path)
        if verify_package(final_path):
            size_kb = os.path.getsize(final_path) / 1024
            print(f"[OK] {os.path.basename(final_path)}: {count} files, {size_kb:.1f} KB")
        else:
            ok = False

    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
