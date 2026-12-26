const DOES = { wall: 'Slows them down. Your people walk around it.', gate: 'Your people can walk through it.', spikes: 'Slows them down and hurts them.', tower: 'Shoots at anyone who comes close.', stone: 'Stronger than wood, and it won\'t burn.', moat: 'Everyone wades slowly, and riders stop.', draw: 'Your people can cross it. Nobody can climb it.', oil: 'Pours on anyone who gets close.', cata: 'Hits crowds from far away.' };
const dropSel = () => { if (G.top) G.top.sel = null; }, leaveTop = f => () => { closeTop(); f(); }, payFor = (c, f) => () => { if (!afford(c)) return toast(`You need ${cost(c)}.`); spend(c); f(); save(); }, hpLine = (n, max) => `Health ${Math.ceil(Math.min(n, max))} of ${max}.`;
const FULL_UP = ['Fully upgraded', () => toast('That\'s as good as it gets.'), { off: 1 }];
function takeDown(h, sure) {
  const t = S.town[h]; if (!t) return; const [n, c] = SITE[t[0]], back = `You get back ${cost(c)}.`; if (!sure) { ui = { k: 'menu', title: `Take down the ${n.toLowerCase()}?`, text: `${back}${lvl(t) > 1 ? ' The upgrades are lost.' : ''}`, opts: [['Keep it', () => { ui = null; }], ['Yes, take it down', () => takeDown(h, 1)]] }; return; }
  ui = null; G.undo = []; dropSel(); for (const i of townTiles(t)) ST[i] = 0; S.town.splice(h, 1); if (!CAN[t[0]] || t[0] === 'house') S.razed.push(t[0]); for (const k in c) S[k] += c[k]; bits(t[1] * 16 + 32, 12, t[2] * 16 + 24, 30, ['#d9b27c', '#8a5f3e', '#6b4530'], 3); addFolk(); replan(); sfx('boom'); G.shake = 6; toast(`${back} You can put it up again from Build.`, 260); save();
}
function townUse(k) {
  const c = { stone: 10 + S.forge * 10, wood: 6 }, top = S.forge > 1 + LV('smithy'), drank = S.drank === S.raid;
  return { pad: shipOn() ? ['The long ship', openShip, { sub: shipN() > 5 ? 'It\'s on its way.' : shipN() > 4 ? 'It\'s ready to go.' : `Part ${shipN() + 1} of 5: ${SHIP[shipN()].n.toLowerCase()}. ${cost(SHIP[shipN()].c)}.` }] : null, smithy: ['Make weapons stronger', forge, { sub: top ? LV('smithy') < 3 ? 'Upgrade the smithy to go further.' : 'As good as steel gets.' : `${cost(c)}. All your weapons hit harder.`, off: top || !afford(c) }], inn: ['Buy everyone a drink', drink, { sub: drank ? 'Not until after the next fight.' : `${S.men.length} food. Everybody likes you more.`, off: drank || S.food < S.men.length }], barracks: ['Train soldiers', () => openRealm('army'), { sub: `${quartered()} of ${beds()} beds full.` }], library: ['Learn', () => openRealm('learn'), { sub: `You have ${S.learn}.`, ic: 'learn' }], market: ['Trade', trade, { sub: `You have ${S.silver} silver.`, ic: 'silver' }], gaol: S.R && ['See the prisoners', () => openRealm('court', 'jail')] }[k];
}
function townCard(h) {
  const t = S.town[h]; if (!t) return null; const [n, c, d] = SITE[t[0]], L = lvl(t), mk = makes(t), use = townUse(t[0]), acts = use ? [use] : [];
  if (L < 3) { const u = upCost(t), need = L < 2 ? 'masonry' : 'steel', ok = knows(need); acts.push([`Upgrade to level ${L + 1}`, () => { if (ok && afford(u)) G.undo = []; upgradeSite(h); }, { sub: `${cost(u)}. ${LIFT[t[0]] || 'Makes half as much again.'}${ok ? '' : ` Learn ${need} first.`}`, off: !ok || !afford(u) }]); } else acts.push(FULL_UP); if (CREW[t[0]]) { const q = chopAct(nodesBy(...heart(t), t[0], 130), t[0], `Clear the ${CREW[t[0]][1]} nearby`); if (q) acts.push(q); }
  acts.push(['Take it down', () => takeDown(h), { sub: `You get back ${cost(c)}.${L > 1 ? ' The upgrades are lost.' : ''}`, danger: 1 }]);
  return { n, lv: L, max: 3, text: mk ? `Makes ${mk[1]} ${RN[mk[0]] || mk[0]} ${S.R ? 'a season' : 'after every raid you win'}.` : d, acts };
}
function fixCard(k) {
  if (!FIXED[k]) return null; const n = FIXED[k][0];
  if (k === 'yard') return { n, text: `You have ${S.men.length} of ${maxMen()} fighters.`, acts: [['Train fighters', train, { sub: '6 food each. Archers need 3 wood too.' }]] };
  if (k === 'table') return { n, text: 'See the land and pick where to go.', acts: [['Open the map', march]] };
  if (k === 'bell') return { n, text: 'Ring it when you don\'t want to wait.', acts: [['Ring the bell', leaveTop(bell), { sub: 'It asks first.' }]] };
  if (k === 'pit2') return { n, text: 'Your people sit here. They fight harder for someone who listens.', acts: [['Sit with them', sit, { sub: S.men.some(m => here(m) && wants(m)) ? 'Somebody wants to talk.' : '' }]] };
  return { n, text: 'It was here before you. Farmers live in it.', acts: [] };
}
function hallCard() {
  const q = seat(), max = hallMax(), text = hpLine(q.hall, max) + (q.hall < max ? ' It gets fixed after every fight.' : '');
  if (G.out) return { n: placeOf(G.out), text, acts: [...(S.R ? [['Open the map', march]] : [['Choose who stays', guard, { sub: `${S.men.filter(m => m.at === G.out).length} on guard. They stay when you leave.` }], ['Bring on the raid', leaveTop(ring), { sub: 'It asks first.' }]]), ['Go home', leaveTop(() => goOut(null))]] };
  const w = waiting(), p = plea(), e = G.envoy && !G.envoy.leave && S.ev, b = beat(), acts = [];
  if (w) acts.push([`Welcome ${w[1]}`, welcome, { sub: `Wants to build: ${SITE[w[0]][0].toLowerCase()}. ${cost(SITE[w[0]][1])}.` }]);
  if (p) acts.push([`Hear ${GUILD[p.g].boss} out`, hearOut, { sub: `Speaks for the ${GUILD[p.g].n.toLowerCase()}.` }]);
  if (e) acts.push(['Hear the messenger', leaveTop(() => { [G.p.x, G.p.z] = near([G.envoy.x + 24, G.envoy.z + 8]); hear(); }), { sub: `From ${LORD[S.ev.l].n}.` }]);
  acts.push(['Talk to Wren', b ? leaveTop(wrenTalk) : wrenTalk, { sub: b ? 'Wren has something to tell you.' : 'Ask what to do next.' }]); if (elderHere()) acts.push([`Talk to ${oldName().toLowerCase()}`, elderTalk]);
  if (!S.keep && S.raid > 4) acts.push(['Build the stone keep', () => { buildKeep(); if (G.top) G.build = 1; }, { sub: `${cost(KEEP)}. Almost twice as hard to break, with two archers on top.`, off: !afford(KEEP) }]);
  return { n: S.keep ? 'Stone keep' : 'Hall', text, acts };
}
function wallCard(i) {
  const b = B.get(i), P = b && PIECE[b.k]; if (!P || b.e) return null;
  return { n: P.n, text: `${b.k === 'moat' ? '' : hpLine(b.hp, Math.max(hpOf(b.k), Math.ceil(b.hp))) + ' '}${DOES[b.k] || ''}`.trim(), acts: [['Take it down', () => { clear([i]); dropSel(); }, { sub: `You get back ${price(P)}.`, danger: 1 }]] };
}
function treeCard(i) {
  const t = TREES.get(i); if (!t || t.down) return null; const k = t.ore || (t.rock ? 'stone' : 'wood'), n = t.rock ? 3 : (knows('saw') ? 7 : 4) * (t.oak ? 2 : 1), hard = t.ore && !knows('pick');
  return { n: t.ore ? `${t.ore[0].toUpperCase() + t.ore.slice(1)} rock` : t.rock ? 'Rock' : t.oak ? 'Big tree' : 'Tree', text: 'Once it\'s gone, it\'s gone for good. You can build on the space.', acts: [[t.rock ? 'Break it' : 'Chop it down', () => {
    if (hard) { sfx('clang'); return toast('It\'s too hard. Learn deep picks first.'); } if (t.down) return; const [x, z] = mid(i); t.hp = 0; t.jolt = 10; t.down = 150; cuts().push(i); did(t.rock ? 'rock' : 'chop'); S[k] += n; sfx(t.rock ? 'clang' : 'axe'); bits(x, 12, z, 6, t.rock ? ['#a8adb9', '#7a8599'] : ['#d9772f', '#e79b3c', '#8a5f3e']); float(`+${n} ${k}`, x, 24, z); sfx('item'); replan(); dropSel(); save();
  }, { sub: hard ? 'Learn deep picks first.' : `+${n} ${k}`, off: !!hard, ic: k }], chopAct(nodesBy(...mid(i), crewOf(t), 72), crewOf(t), `Send ${G.out ? 'your people' : crewOf(t) === 'pit' ? 'the quarry workers' : crewOf(t) === 'ore' ? 'the miners' : 'the woodcutters'}`)].filter(q => q) };
}
function cityCard(key) {
  const r = G.out; if (!r || !cityOn(r)) return null; const L = prov(r);
  if (key.startsWith('house')) { if (!cityRect(r, key)) return null; const c = townCost(r); return { n: 'Houses', lv: L.town, max: 4, text: `${RG[r].n} is a ${CITY[L.town].toLowerCase()}.${L.town > 1 ? ' New people come every season.' : ''}`, acts: [L.town < 4 ? ['More houses', payFor(c, () => { growCity(r); toast('More people will come every season.'); }), { sub: `${cost(c)}. Room for one more building, more people and more guards.`, off: !afford(c) }] : FULL_UP] }; }
  const D = DIST[key], n = D && dl(r, key); if (!n) return null; const c = distCost(r, key), o = m => Object.entries(D[1]).map(([q, v]) => `${v * m + (key === 'market' && roadAt(r) ? m : 0)} ${RN[q] || q}`).join(', '), g = o(n);
  return { n: D[0], lv: n, max: 3, text: `${g ? `Makes ${g} a season. ` : ''}${D[2]}`, acts: [canD(r, key) ? [`Upgrade to level ${n + 1}`, payFor(c, () => { addD(r, key); sfx('level'); toast('It\'s bigger now.'); }), { sub: `${cost(c)}. ${g ? `Makes ${o(n + 1)} a season.` : D[2]}`, off: !afford(c) }] : FULL_UP] };
}
function cardOf(t) { return !t || G.land ? null : t.t === 'tidy' ? tidyCard(t.id) : t.t === 'hall' ? hallCard() : t.t === 'wall' ? wallCard(t.i) : t.t === 'tree' ? treeCard(t.i) : t.t === 'city' ? cityCard(t.key) : G.out ? null : t.t === 'town' ? townCard(t.h) : t.t === 'fix' ? fixCard(t.k) : null; }
