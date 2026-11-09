#!/bin/bash
# بن السرايا — parallel image search (4 at a time)
mkdir -p /home/z/my-project/scripts/imgjson
cd /home/z/my-project/scripts/imgjson

search() {
  name="$1"; query="$2"
  if [ -s "$name.json" ] && grep -q '"success": true' "$name.json" 2>/dev/null; then
    echo "SKIP $name"; return 0
  fi
  z-ai image-search -q "$query" --count 4 --gl us --no-rank -o "$name.json" >/dev/null 2>&1
  echo "DONE $name ($?)"
}

# batch definitions: name|query
ALL=(
"turkish-cup|turkish coffee in traditional ornate cup with coffee beans dark moody background"
"turkish-pour|turkish coffee being poured from copper cezve with foam"
"turkish-card|turkish coffee cup with cardamom pods on dark table"
"arabic-dallah|arabic coffee dallah pot pouring golden coffee into small cups"
"espresso|espresso shot pouring from espresso machine dark background"
"beans-dark|dark roasted coffee beans close up glossy premium"
"beans-light|light roast coffee beans close up warm tone"
"beans-spices|coffee beans with cardamom and spices on dark rustic table"
"dallah-copper|traditional brass arabic coffee dallah pot elegant"
"cups-ornate|arabic coffee cups ornate gold set elegant"
"grinder|manual coffee grinder vintage brass dark background"
"roastery|artisan coffee roasting machine with roasted beans dark"
"coffee-house|traditional middle eastern coffee house interior atmospheric"
"coffee-hands|hands holding arabic coffee cups hospitality"
"beans-burlap|coffee beans in burlap sack rustic premium"
"cezve-steam|copper cezve turkish coffee with steam dark moody"
)

i=0
for item in "${ALL[@]}"; do
  name="${item%%|*}"; query="${item#*|}"
  search "$name" "$query" &
  i=$((i+1))
  if [ $((i % 4)) -eq 0 ]; then wait; fi
done
wait
echo "ALL SEARCHES COMPLETE"
