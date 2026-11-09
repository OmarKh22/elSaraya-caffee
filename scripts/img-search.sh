#!/bin/bash
# بن السرايا — image searches with stdout capture
DIR=/home/z/my-project/scripts/imgjson
mkdir -p "$DIR"
cd "$DIR"

search() {
  name="$1"; query="$2"
  if [ -s "$name.json" ] && grep -q '"success": true' "$name.json" 2>/dev/null; then
    echo "SKIP $name"
    return 0
  fi
  z-ai image-search -q "$query" --count 4 --gl us --no-rank 2>/dev/null | sed -n '/^{/,$p' > "$name.json"
  if [ -s "$name.json" ]; then echo "OK $name"; else echo "FAIL $name"; rm -f "$name.json"; fi
}

search "$@"
