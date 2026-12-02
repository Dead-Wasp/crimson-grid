import re
import sys
from collections import defaultdict
from pathlib import Path

TABLE_HEADER = re.compile(r'^\[\s*(".*"|[^\]]+?)\s*\]\s*$')


def main():
    if len(sys.argv) != 4:
        sys.exit("usage: merge_ru_names.py <header> <fragments-dir> <output>")

    header, fragments, output = map(Path, sys.argv[1:4])
    if not header.is_file():
        sys.exit(f"merge_ru_names.py: header not found: {header}")

    files = sorted(fragments.rglob("*.toml"))
    # one repeated key makes the whole file unreadable, and the game then starts without any Russian names
    duplicates = duplicate_keys(files, fragments)
    if duplicates:
        lines = [f"  {key}: {', '.join(places)}" for key, places in sorted(duplicates.items())]
        sys.exit("merge_ru_names.py: the same name is translated in several fragments, keep one:\n" + "\n".join(lines))

    output.parent.mkdir(parents=True, exist_ok=True)
    tmp = output.with_suffix(output.suffix + ".tmp")
    parts = [header.read_text(encoding="utf-8")]
    parts.extend(f.read_text(encoding="utf-8") + "\n" for f in files)
    tmp.write_text("".join(parts), encoding="utf-8")
    tmp.replace(output)


def duplicate_keys(files, root):
    places = defaultdict(list)
    for file in files:
        for number, line in enumerate(file.read_text(encoding="utf-8").splitlines(), 1):
            match = TABLE_HEADER.match(line)
            if match:
                places[match.group(1)].append(f"{file.relative_to(root)}:{number}")
    return {key: where for key, where in places.items() if len(where) > 1}


if __name__ == "__main__":
    main()
