async (page0) => { const ctx=await page0.context().browser().newContext({viewport:{width:390,height:844},deviceScaleFactor:2}); const page=await ctx.newPage();
  await ctx.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  const errs=[],out={}; page.on('pageerror',e=>errs.push((e.message+' '+(e.stack||'').split('\n').slice(1,3).join('|')).slice(0,250)));
  const U='http://127.0.0.1:8792/index.html?'; const ev=s=>page.evaluate(s=>(0,eval)(s),s), w=ms=>page.waitForTimeout(ms);
  await page.goto(U+Date.now()); await w(700); await ev("labStart(labBy('age'))"); await w(200); await ev('ui=null');
  out.gift=await ev("S.silver=50;S.R.end=0;S.R.ch.cart=1;house('crown').st='war';house('crown').m=0;gift('crown');[house('crown').st,S.silver].join()");
  out.other=await ev("house('orrin').st='war';house('orrin').m=0;gift('orrin');[house('orrin').st,S.silver].join()");
  out.after=await ev("S.R.end='free';gift('crown');house('crown').st");
  out.army=await ev("S.R.end=0;house('crown').st='war';S.R.tax=0;for(const h of HK)if(h!=='crown'){house(h).st='peace'}S.men=S.men.filter(m=>m.n!=='Osric');S.grave.push({n:'Osric',r:1});ui=null;CH.find(q=>q.id==='army').run();JSON.stringify(ui).slice(0,420)");
  out.bury=await ev("ui=null;const m9=S.men[0];S.R.fam.sp={n:m9.n,h:'orrin'};die(m9);mourn();JSON.stringify([ui.t||ui.L||ui.lines||ui.text||Object.values(ui)[1],S.R.fam.sp])");
  await ev('title()'); await w(300); await ev("labStart(labBy('guns'))"); await w(300); for(let k=0;k<6&&await ev("!!(ui&&ui.k==='say')");k++){ await page.locator('#o .box').click(); await w(380);} await w(300);
  await ev("ui=null;S.wep='rep';if(S.weps&&!S.weps.includes('rep'))S.weps.push('rep')"); out.wep=await ev('wep()');
  await ev("window.n9=0;const L9=land;window.land=p=>{n9++;return L9(p)};inp.atk=1"); await w(2500); out.shots=await ev('n9'); await ev('inp.atk=0'); 
  let seen=0; for(let i=0;i<60;i++){ if(await ev("!document.querySelector('#edge').hidden")){ if(!seen) await page.screenshot({path:'/tmp/holdfast-shots/s_edge.png'}); seen++; } await w(150);} out.edge=seen;
  out.errs=errs; await ctx.close(); return JSON.stringify(out); }
