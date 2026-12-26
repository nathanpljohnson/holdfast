cd "$(dirname "$0")/.." || exit 1
P=$(mktemp -d)
one() { n=$1; shift; env "$@" node test/bot.js ${n%%.*} > $P/$n.txt 2>&1; echo "$n $(grep -m1 -E '[0-9]+ ok, ' $P/$n.txt | cut -c1-700) $(grep -m1 Error $P/$n.txt)"; }
for m in rules folk war; do one $m A=1 & done
for p in lab scout field city crowd kin era steam sky court; do one realm.$p PART=$p & done
wait
