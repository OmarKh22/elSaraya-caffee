#!/bin/bash
# بن السرايا — image search batch
mkdir -p /home/z/my-project/scripts/imgjson
cd /home/z/my-project/scripts/imgjson

run() {
  name="$1"; query="$2"
  if [ -s "$name.json" ] && grep -q '"success": true' "$name.json" 2>/dev/null; then
    echo "SKIP $name"; return
  fi
  echo "SEARCH $name ..."
  z-ai image-search -q "$query" --count 4 --gl us --no-rank -o "$name.json" 2>&1 | tail -1
}

run turkish-cup    "turkish coffee in traditional ornate cup with coffee beans dark moody background"
run turkish-pour   "turkish coffee being poured from copper cezve with foam"
run turkish-card   "turkish coffee cup with cardamom pods on dark table"
run arabic-dallah  "arabic coffee dallah pot pouring golden coffee into small cups"
run espresso       "espresso shot pouring from espresso machine dark background"
run beans-dark     "dark roasted coffee beans close up glossy premium"
run beans-light    "light roast coffee beans close up warm tone"
run beans-spices   "coffee beans with cardamom and spices on dark rustic table"
run dallah-copper  "traditional brass arabic coffee dallah pot elegant"
run cups-ornate    "arabic coffee cups ornate gold set elegant"
run grinder        "manual coffee grinder vintage brass dark background"
run roastery       "artisan coffee roasting machine with roasted beans dark"
run coffee-house   "traditional middle eastern coffee house interior atmospheric"
run coffee-hands   "hands holding arabic coffee cups hospitality"
run beans-burlap   "coffee beans in burlap sack rustic premium"
run cezve-steam    "copper cezve turkish coffee with steam dark moody"

echo "ALL DONE"
