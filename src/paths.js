const PATHN = { light: ['Light', 'Mirrors and lasers.'], metal: ['Heavy metal', 'Rods, cables and thick hulls.'], machines: ['Machines', 'Satellites, drones and factories that think.'], people: ['People', 'Captains, cities and friends.'] }, PATHK = Object.keys(PATHN), PCOST = [70, 120, 190, 280, 400];
const STECH = {
  las: { p: 'light', n: 'Sky lasers', d: 'Build lasers on the ground that hit ships in the sky.', b: 'Lose a ship, or have 4 ships', w: () => allShips('us') > 3 },
  aim: { p: 'light', n: 'Aimed mirrors', d: 'Point your mirrors at a planet to light it up, or to block its sun.', b: 'Have 10 mirrors', w: () => swarmN() > 9 },
  push: { p: 'light', n: 'Light sails', d: 'Your mirrors push your ships. Trips get shorter.', b: 'Have 25 mirrors', w: () => swarmN() > 24 },
  shot: { p: 'light', n: 'Sun shot', d: 'Your mirrors cook enemy ships in battle. With 75 of them, you can burn a whole planet.', b: 'Win 3 ship battles', w: () => done2('skywin', 3) },
  lens: { p: 'light', n: 'Cold lenses', d: 'Your sky lasers hit twice as hard, and burn junk twice as fast.', b: 'Have 3 sky lasers', w: () => worldsOf('us').reduce((a, w) => a + (gal().w[w].las || 0), 0) > 2 },
  rod: { p: 'metal', n: 'Rods', d: 'Drop heavy metal from orbit. Nothing can stop it.', b: 'Dig up 40 titanium', w: () => (rawOf().tita || 0) > 39 },
  hook: { p: 'metal', n: 'Skyhooks', d: 'Build a spinning cable that throws your ships for free.', b: 'Hold 2 planets', w: () => worldsOf('us').length > 1 },
  sling: { p: 'metal', n: 'Slingers', d: 'Throw rocks at planets, dump gravel in their sky, and build slingers on moons.', b: 'Have 3 mines on moons or rocks', w: () => !!gal().m && mySites().filter(id => siteOf(id).b.includes('mine')).length > 2 },
  hull: { p: 'metal', n: 'Thick hulls', d: 'Your ships are a quarter tougher in every fight.', b: 'Have 15 ships', w: () => allShips('us') > 14 },
  heavy: { p: 'metal', n: 'Heavier rods', d: 'Drop 6 rods at once, not 4.', b: 'Take 2 planets by force', w: () => done2('skytake', 2) },
  relay: { p: 'machines', n: 'Armed satellites', d: 'Each of your satellites shoots at enemy ships every season.', b: 'Have 2 satellites up', w: () => worldsOf('us').reduce((a, w) => a + (gal().w[w].sat || 0), 0) > 1 },
  seed: { p: 'machines', n: 'Copiers', d: 'Build a factory that builds more of itself.', b: 'Have 4 factories over Home', w: () => Object.keys(gal().w.home.b ? gal().w.home.b.c : {}).length > 3 },
  pilot: { p: 'machines', n: 'Ships that fly themselves', d: 'Your ships cost half as much silver to keep flying.', b: 'Have 12 ships', w: () => allShips('us') > 11 },
  cloud: { p: 'machines', n: 'Drone clouds', d: 'Take twice as many drones into a ship battle.', b: 'Have 20 drones', w: () => madeOf().drone > 19 },
  mind: { p: 'machines', n: 'Thinking factories', d: 'Factories over Home make half as much again.', b: 'Have 9 factories over Home', w: () => Object.keys(gal().w.home.b ? gal().w.home.b.c : {}).length > 8 },
  school: { p: 'people', n: 'Flight school', d: 'New captains start out better, and learn twice as fast.', b: 'Have a captain', w: () => (gal().cap || []).length > 0 },
  town: { p: 'people', n: 'Real cities', d: 'Your planets can grow two sizes bigger.', b: 'Grow a planet to size 3', w: () => worldsOf('us').some(w => gal().w[w].dev > 2) },
  voice: { p: 'people', n: 'A good speaker', d: 'You get 2 extra votes at the big table.', b: 'Have one friend out there', w: () => powers().some(p => gal().p[p].m > 5 || gal().p[p].pact) },
  ears: { p: 'people', n: 'Ears everywhere', d: 'You see every ship that moves, even the hidden ones.', b: 'Know 2 other powers well', w: () => powers().filter(p => gal().p[p].m > 1).length > 1 },
  one: { p: 'people', n: 'One people', d: 'Your planets drift away from you half as fast.', b: 'Hold 5 planets', w: () => worldsOf('us').length > 4 }
}, STK = Object.keys(STECH), pathL = p => STK.filter(k => STECH[k].p === p);
const USED9 = { las: 'las', broom: 'las', push: 'push', hook: 'hook', grow: 'aim', shade: 'aim', gun: 'shot', copy: 'seed', rod: 'rod', sling: 'sling', aim: 'sling' };
function pathFix() {
  const K = gal(); if (!K || K.kn) return; K.kn = {}; if (K.t - (K.t0h === undefined ? K.t : K.t0h) < 2) return; const F = K.fct || {}, add = k => { K.kn[k] = 1; }; for (const f in USED9) if (F[f]) add(USED9[f]); for (const p of PATHK) add(pathL(p)[0]); for (const w of worldsOf('us')) { if (K.w[w].las) add('las'); if (K.w[w].hook) add('hook'); if (K.w[w].dev > 3) add('town'); } if (K.aim) add('aim'); if (swarmN() > 74) add('shot'); const c = K.w.home.b ? Object.values(K.w.home.b.c) : []; if (c.includes('seed')) add('seed'); if (slingN()) add('sling'); pathMain();
}
const kn9 = k => { const K = gal(); return !!(K && K.kn && K.kn[k]); }, allSk = () => { const K = gal(); K.kn = Object.fromEntries(STK.map(k => [k, 1])); K.main = K.main || 'light'; }, pathN = p => pathL(p).filter(kn9).length, pathMain = () => { const K = gal(); if (!K.main) K.main = PATHK.find(p => pathN(p) > 2) || null; }, nextOf = p => pathL(p).find(k => !kn9(k)), skCost = k => { const K = gal(), T = STECH[k], c = PCOST[pathL(T.p).indexOf(k)] * (K.main && K.main !== T.p ? 2 : 1); return T.w() ? Math.ceil(c / 2) : c; }, canSk = () => gal().kn && gal().skT !== gal().t && PATHK.map(nextOf).find(k => k && S.learn >= skCost(k)), devMax = () => kn9('town') ? 6 : 4;
const MAIN9 = { light: 'Your mirrors burn an enemy ship over your planets every season, if you have 10 of them.', metal: 'You get 3 free rods every year, and your soldiers land with a fifth more behind them.', machines: 'You get 2 robots and 3 drones for free every year, and robots dig twice as much.', people: 'You get 2 extra votes at the big table, and your captains like you more every year.' }, mainIs = p => !!(gal() && gal().main === p);
function mainTurn(rep) {
  const K = gal(), M6 = madeOf(); if (!K.main) return; if (mainIs('light') && swarmN() > 9) { const w = worldsOf('us').find(z => Object.keys(K.w[z].f).some(p => p !== 'us' && K.w[z].f[p] > 0 && foesP('us', p))); if (w) { const p = Object.keys(K.w[w].f).find(z => z !== 'us' && K.w[w].f[z] > 0 && foesP('us', z)); K.w[w].f[p]--; rep.push(`Your mirrors burned a ship from ${pn(p)} over ${WD[w].n}.`); } }
  if (K.t % 4) return; if (mainIs('metal')) { M6.rod = (M6.rod || 0) + 3; rep.push('Your people made 3 rods this year without being asked.'); } if (mainIs('machines')) { M6.robot = (M6.robot || 0) + 2; M6.drone = (M6.drone || 0) + 3; rep.push('Your machines made 2 more robots and 3 more drones by themselves.'); } if (mainIs('people')) for (const c of caps()) likeC(c, .6);
}
function gift9(k) {
  const K = gal(), M6 = madeOf(), foe = WK.find(w => K.p[K.w[w].o] && K.p[K.w[w].o].st === 'war'), mine9 = worldsOf('us'), hot = mine9.find(w => !K.w[w].las) || 'home', G9 = {
    rod: () => (M6.rod = (M6.rod || 0) + 4, ['Four of them are ready.', foe ? 'x_' + foe : null]), heavy: () => (M6.rod = (M6.rod || 0) + 6, ['Six of them are ready.', foe ? 'x_' + foe : null]), las: () => (K.w[hot].las = (K.w[hot].las || 0) + 1, [`The first one is already up, on ${WD[hot].n}.`, 'd_' + hot]), relay: () => (M6.sat = (M6.sat || 0) + 2, ['Two satellites are ready to go up.', 'd_' + hot]), cloud: () => (M6.drone = (M6.drone || 0) + 10, ['Ten more drones are ready.', 'bots']), aim: () => (K.swarm = (K.swarm || 0) + 5, ['Five more mirrors went up.', 'real']), push: () => (K.swarm = (K.swarm || 0) + 5, ['Five more mirrors went up.', null]), school: () => { for (const c of caps()) capXp(c, 1); return ['Everybody you have got a bit better today.', 'crew']; }, town: () => ['Your planets have room for a lot more people now.', mine9.find(w => w !== 'home')], voice: () => ['People stop talking when you stand up now.', K.cn ? 'table' : null]
  }[k]; return G9 ? G9() : null;
}
function learnShow(k) { const g = gift9(k), T = STECH[k], K = gal(), one = K.main && pathN(K.main) === 3 && T.p === K.main, L = [`${T.n}. ${T.d}`, ...(g ? [g[0]] : []), ...(one ? [`That's three things from one list. Your people are ${PATHN[K.main][0].toLowerCase()} people now. ${MAIN9[K.main]}`] : [])], back = () => openRealm('stars', 'paths'); save(); say(L, null, [...(g && g[1] ? [['Show me', () => openRealm('stars', g[1])]] : []), ['Good', back]]); }
function learnSk(k) { const K = gal(), c = skCost(k); if (kn9(k) || S.learn < c || K.skT === K.t) return 0; S.learn -= c; K.kn[k] = 1; K.skT = K.t; const m = K.main; pathMain(); sfx('level'); card(STECH[k].n, K.main && !m ? `Your people are all in on ${PATHN[K.main][0].toLowerCase()}` : 'You know how to do it now'); save(); return 1; }
function pathsTab(b, back) {
  const K = gal(), H = [line('Learning', S.learn)]; H.push(`<p>${esc(K.main ? `Your people are best at ${PATHN[K.main][0].toLowerCase()}. ${MAIN9[K.main]} Everything else costs twice as much.` : 'Learn 3 things from one list and that\'s what your people are best at. Everything else will cost twice as much, so choose carefully.')}</p>`);
  for (const p of PATHK) { const k = nextOf(p), n = pathN(p), c = k && skCost(k); H.push(k ? b(STECH[k].n, () => { if (learnSk(k)) learnShow(k); }, { sub: `${PATHN[p][0]}, ${n} of 5. ${STECH[k].d} ${c} learning.${STECH[k].w() ? ' Half price.' : ` Half price if you: ${STECH[k].b[0].toLowerCase() + STECH[k].b.slice(1)}.`}`, off: S.learn < c || K.skT === K.t }) : line(PATHN[p][0], 'All of it')); }
  if (K.skT === K.t) H.push('<p>You\'ve learned something this season. Come back next season.</p>'); const L = STK.filter(kn9); if (L.length) H.push(line('You know', L.map(k => STECH[k].n.toLowerCase()).join(', '))); H.push(back); return listOf(null, H);
}
const pathRow = b => b('Learn something new', () => openRealm('stars', 'paths'), { sub: canSk() ? 'You have enough learning for one.' : `${S.learn} learning so far.` });

const RANK9 = [/^Attack their|^Land your|^Settle here|^Starve|^Take it/, /^Hit it from|^They're landing|^Clear the junk/, /^Go down|^Go up|^Go inside|^Learn/, /^Guard its/, /^Grow this/, /^What it's for/, /^Build ships/, /^Keep them/, /^Go and visit/, /^Your people/];
const text9 = h => h.replace(/<small[\s\S]*?<\/small>/g, '').replace(/<[^>]+>/g, '').trim();
function trim9(w, H, b) {
  const isB = h => h.includes('<button'), B = H.filter(isB), back = B[B.length - 1], L = B.slice(0, -1); if (L.length < 8 || G.more9 === w) return H; const own = gal().w[w].own || 0, sc = h => { const t = text9(h); if (own > 49 && /^Go and visit/.test(t)) return -1; const i = RANK9.findIndex(r => r.test(t)); return i < 0 ? h.includes(' disabled') ? 30 : 12 : i + (h.includes(' disabled') ? 9 : 0); }, keep = new Set(L.map((h, i) => [sc(h), i, h]).sort((a, z) => a[0] - z[0] || a[1] - z[1]).slice(0, 6).map(q => q[2]));
  return [...H.filter(h => !isB(h) || keep.has(h)), b(`Everything else (${L.length - 6})`, () => { G.more9 = w; sfx('blip'); again(); }), back];
}

const norm9 = t => t.replace(/[0-9]+/g, '#').replace(/#(st|nd|rd|th)/g, '#');
function fold9(rep) {
  const K = gal(); if (!K) return rep; const M = K.rl = K.rl || {}, U = K.us9, out = [], old = [], use = []; K.us9 = null; for (const t of rep) { const n = norm9(t), was = M[n]; M[n] = K.t; (/^Your governors spent/.test(t) ? use : was !== undefined && K.t - was < 3 && !/\bcost .*\d/.test(t) ? old : out).push(t); } for (const n in M) if (K.t - M[n] > 3) delete M[n];
  if (U) { const L = [U.pay ? `${U.pay} silver to keep your ships flying` : '', U.bl ? `${U.bl} silver lost because ${U.by} has Home blocked` : '', U.trib || '', U.big || '', U.law || '', U.wage || '', U.cold || ''].filter(Boolean); if (L.length) use.push(`The usual: ${L.join(', and ')}.`); } const R9 = [...out, ...use, ...old]; R9.fold = [out, use, old]; return R9;
}
