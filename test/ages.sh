cd "$(dirname "$0")/.." || exit 1
python3 - <<'P'
s=open('test/bot.js').read()
a="if (S.R.end && !LN) break;"; assert s.count(a)==1
s=s.replace(a,"if (globalThis.E0 !== era()) { globalThis.E0 = era(); console.log('ERA ' + era() + ' at ' + S.R.t); } if (S.R.end && !globalThis.EE) { globalThis.EE = 1; console.log('END at ' + S.R.t); } if (S.R.t === 44) console.log('GOAL ' + realmGoal() + ' | high ' + prov('high').o + ' ' + prov('high').g + ' bridge ' + prov('bridge').o + ' lands ' + mine().length + ' ch ' + Object.keys(S.R.ch).join());")
open('test/tmp_dbg.js','w').write(s)
P
for s in 3 4 5; do for h in 1 2; do (echo "h$h s$s $(env $1 HARD=$h SEASONS=${N:-45} node test/tmp_dbg.js reign $s ok 2>&1 | grep -oE 'ERA [0-9] at [0-9]+|END at [0-9]+|GOAL.*|.*Error.*' | cut -c1-420 | tr '\n' '|')") & done; done; wait; rm test/tmp_dbg.js
