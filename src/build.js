const piece = () => pieces()[G.piece % pieces().length], price = P => [P.wood && P.wood + ' wood', P.stone && P.stone + ' stone'].filter(Boolean).join(', '), houseAt = i => G.land || G.out ? -1 : S.town.findIndex(t => townTiles(t).includes(i)), lifted = () => G.lift >= 0 ? townTiles(S.town[G.lift]) : [];
function whyNot(i) { if (G.land || noBuild(i)) return G.out ? 'That\'s too close to the edge.' : 'You can only build on your side of the river.'; if (standing(i)) return TREES.get(i).rock ? 'Break this rock first. You\'ll get stone for it.' : 'Chop this tree down first. You\'ll get wood for it.'; return ST[i] ? 'Something\'s already here.' : ''; }
function aside() { for (const u of [G.p, ...G.u, ...G.work]) { if (u.st === 'dead' || u.in || free(u.x, u.z, u.team || 0)) continue; let q = null; for (let r = 10; r < 110 && !q; r += 8) for (let a = 0; a < 12 && !q; a++) { const x = u.x + Math.sin(a * .5236) * r, z = u.z + Math.cos(a * .5236) * r; if (free(x, z, u.team || 0)) q = [x, z]; } [u.x, u.z] = q || rally(); } }
function pull(i) { const P = PIECE[B.get(i).k], [x, z] = mid(i); S.wood += P.wood; S.stone += P.stone || 0; B.delete(i); bits(x, 8, z, 8, '#d9b27c'); }
function raise(L) {
  const k = piece(), P = PIECE[k]; let n = 0, why = '';
  for (const i of L) {
    const o = B.get(i), R = o ? PIECE[o.k] : { wood: 0 }; if (o && (o.k === k || L.length > 1)) continue; const no = whyNot(i); if (no) { why = no; continue; }
    if (S.wood + R.wood < P.wood || S.stone + (R.stone || 0) < (P.stone || 0)) { const rock = S.wood + R.wood >= P.wood; why = rock ? 'Not enough stone. Follow the arrow to a rock and swing at it.' : 'Not enough wood. Follow the arrow to a tree and swing at it.'; seek(rock); break; }
    if (o) pull(i); S.wood -= P.wood; S.stone -= P.stone || 0; const [x, z] = mid(i); B.set(i, { k, hp: hpOf(k), born: 14 }); bits(x, 4, z, 10, ['#d9b27c', '#c9b184']); n++;
  }
  if (n) { replan(); aside(); sfx('axe'); G.shake = 2; save(); } if (why) toast(why);
}
function clear(L) { const D = L.filter(i => B.has(i) && !B.get(i).e); if (!D.length) return; D.forEach(pull); replan(); sfx('door'); save(); }
function row(a, b) { const x = b % TW - a % TW, z = (b / TW | 0) - (a / TW | 0), h = Math.abs(x) >= Math.abs(z), n = h ? x : z; return Array.from({ length: Math.abs(n) + 1 }, (_, i) => a + Math.sign(n) * i * (h ? 1 : TW)); }
function sketch(L) { const h = L.length === 1 ? houseAt(L[0]) : -1; if (h >= 0) return houseMenu(h); if (G.raze) { if (L.length === 1 && ST[L[0]] === 1) toast('This one has to stay.'); clear(L); } else raise(L); }
function endSite() { G.site = 0; G.lift = -1; G.redo = 0; G.aim = null; }
function houseMenu(h) {
  const t = S.town[h], [n, c] = SITE[t[0]]; ui = { k: 'menu', title: n, opts: [
    ['Move it', () => { ui = null; endSite(); G.site = t[0]; G.lift = h; G.toast = null; G.aim = [t[1] * 16 + 32, t[2] * 16 + 24]; }, { sub: 'Free. Tap where it should go.' }],
    ['Take it down', () => { ui = null; for (const i of townTiles(t)) ST[i] = 0; S.town.splice(h, 1); S.razed.push(t[0]); for (const k in c) S[k] += c[k]; bits(t[1] * 16 + 32, 12, t[2] * 16 + 24, 30, ['#d9b27c', '#8a5f3e', '#6b4530'], 3); addFolk(); replan(); sfx('boom'); G.shake = 6; toast(`You get back ${cost(c)}. You can put it up again from Build.`, 260); save(); }, { sub: `You get back ${cost(c)}.` }],
    ['Leave it', () => { ui = null; }]] };
}
function rebuild(k) { if (!afford(SITE[k][1])) return toast(`You need ${cost(SITE[k][1])}.`); endSite(); G.site = k; G.redo = 1; }
function seek(rock) { G.find = { rock: !!rock, end: frames + 1500 }; }
function stock() {
  const go = r => () => { ui = null; G.build = 0; seek(r); toast('Follow the gold arrow, then swing.', 260); }; ui = { k: 'menu', title: 'How to get things', opts: [
    ['Wood', go(0), { sub: 'Swing at trees. 4 wood each. Tap to see the closest ones.', ic: 'wood' }], ['Stone', go(1), { sub: 'Swing at grey rocks. 3 stone each. Tap to see the closest ones.', ic: 'stone' }],
    ['Food', () => { ui = null; }, { sub: 'Your farmers bring it in on their own. Each house you add means one more farmer, up to 6.', ic: 'food' }], ['Close', () => { ui = null; }]], text: 'Every raid you win gives you some of all three. Trees and rocks grow back after a minute and a half. A second base sends more after every raid.' };
}
