const CREW = { cutter: ['Woodcutters', 'trees', 'tree'], pit: ['Quarry workers', 'rocks', 'rock'], ore: ['Miners', 'iron rocks', 'iron rock'] }, CREWB = { cutter: 'woodcutters', pit: 'a quarry', ore: 'an iron mine' };
const crewOf = t => t.ore ? 'ore' : t.rock ? 'pit' : 'cutter', nodeGives = t => [t.ore || (t.rock ? 'stone' : 'wood'), t.rock ? 3 : (knows('saw') ? 7 : 4) * (t.oak ? 2 : 1)];
const crewHere = k => G.out ? k !== 'ore' || knows('pick') : built(k), crewName = k => G.out ? 'Your people' : CREW[k][0];
const jobs = () => { const J = S.jobs ||= {}, k = G.out || 'home'; return J[k] = (J[k] || []).filter(i => standing(i) && !noBuild(i)); };
function nodesBy(x, z, k, r) { const L = []; for (const [i, t] of TREES) { if (t.down || crewOf(t) !== k || noBuild(i)) continue; const [a, b] = mid(i), d = hyp(a - x, b - z); if (d < r) L.push([d, i]); } return L.sort((a, b) => a[0] - b[0]).map(q => q[1]); }
function chopCost(L) {
  if (G.out) return ''; const sum2 = () => { const o = {}; for (const q of S.town.map(makes)) if (q) o[q[0]] = (o[q[0]] || 0) + q[1]; return o; }, a = sum2(); for (const i of L) TREES.get(i).down = 1; const b = sum2(); for (const i of L) delete TREES.get(i).down;
  return Object.keys(a).filter(k => b[k] < a[k]).map(k => ` After that you make ${b[k]} ${RN[k] || k} ${S.R ? 'a season' : 'a raid'}, not ${a[k]}.`).join('');
}
function chopAct(L, k, label) {
  const busy = jobs().filter(i => L.includes(i)); if (busy.length) return ['Stop clearing', () => { const s = new Set(L); S.jobs[G.out || 'home'] = jobs().filter(i => !s.has(i)); save(); }, { sub: `${busy.length} left to clear.` }];
  if (!L.length) return null; const o = {}; for (const i of L) { const [q, n] = nodeGives(TREES.get(i)); o[q] = (o[q] || 0) + n; }
  return [label, () => { const J = jobs(); S.jobs[G.out || 'home'] = [...J, ...L.filter(i => !J.includes(i))]; sfx('axe'); toast(`${crewName(k)} are on it. They'll bring back ${cost(o)}.`, 240); G.chopped = null; dropSel(); save(); }, { sub: crewHere(k) ? `${L.length} ${CREW[k][L.length > 1 ? 1 : 2]}, +${cost(o)}.${chopCost(L)}` : G.out ? 'Learn deep picks first.' : `Build ${CREWB[k]} first.`, off: !crewHere(k) }];
}
function fell(i) { const t = TREES.get(i), [k, n] = nodeGives(t), [x, z] = mid(i); t.down = 150; t.jolt = 10; cuts().push(i); S[k] = (S[k] || 0) + n; float(`+${n} ${RN[k] || k}`, x, 24, z); const g = G.chopped ||= {}; g[k] = (g[k] || 0) + n; replan(); }
function chopJob(w) {
  if (!w.crew && !G.out || w.crew && !CREW[w.crew]) return 0; const J = (S.jobs || {})[G.out || 'home']; if (!J || !J.length) { w.job = null; return 0; }
  if (w.job == null || !standing(w.job) || !J.includes(w.job)) {
    w.job = null; const taken = new Set(G.work.map(q => q.job)); let best = -1, bd = 1e9; for (const i of jobs()) { const k = crewOf(TREES.get(i)); if (taken.has(i) || !G.out && k !== w.crew) continue; const d = hyp(mid(i)[0] - w.x, mid(i)[1] - w.z); if (d < bd) { bd = d; best = i; } }
    if (best < 0) return 0; w.job = best; w.n = 0; w.way = flow([best], 0);
  }
  const t = TREES.get(w.job), [x, z] = mid(w.job); w.spot = null; if (hyp(x - w.x, z - w.z) > 18) { const j = w.way[tileAt(w.x, w.z)] < 1e8 ? down(w.way, { x: w.x, z: w.z, team: 0 }) : -1; step(w, ...(j >= 0 && j !== w.job ? mid(j) : [x, z])); return 1; }
  w.yaw = Math.atan2(x - w.x, z - w.z); if (++w.n % 32 === 0) { t.jolt = 10; bits(x, 12, z, 4, t.rock ? ['#a8adb9', '#7a8599'] : ['#d9772f', '#e79b3c', '#8a5f3e']); if (!G.top && hyp(x - G.p.x, z - G.p.z) < 150) sfx(t.rock ? 'clang' : 'axe'); }
  if (w.n < 170 / (w.lv || 1)) return 1; const k = crewOf(t); fell(w.job); w.job = null; w.n = 0; const left = jobs(); if (!left.some(i => G.out || crewOf(TREES.get(i)) === k)) { toast(`${crewName(k)} are done. They brought back ${cost(G.chopped)}.`, 260); G.chopped = null; } save(); return 1;
}
function drawJobs(T) { if (S.jobs) for (const i of S.jobs[G.out || 'home'] || []) if (standing(i)) { const [x, z] = mid(i), k = 15 + Math.sin(T * 4 + i) * 1.5; if (seen(x, z, 20)) outline(x, z, k, k, [.4, .85, 1]); } }
