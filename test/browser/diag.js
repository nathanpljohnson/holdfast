async (page0) => { const ctx=await page0.context().browser().newContext({viewport:{width:390,height:844}}); const page=await ctx.newPage();
  await ctx.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  const errs=[],out={}; page.on('pageerror',e=>errs.push(e.message)); const ev=s=>page.evaluate(s=>(0,eval)(s),s), w=ms=>page.waitForTimeout(ms);
  await page.goto('http://127.0.0.1:8792/index.html?'+Date.now()); await w(600);
  for(const id of ['guns','rails','planes']){ await ev(`LAB=null;labStart(labBy('${id}'))`); await w(300); for(let k=0;k<7&&await ev("!!(ui&&ui.k==='say')");k++){ await page.locator('#o .box').click(); await w(350);} await w(2800);
    out[id]=await ev("(()=>{const c=L=>L.reduce((o,u)=>(o[u.k]=(o[u.k]||0)+1,o),{});return {era:era(),us:c(men()),them:c(foes()),pieces:c([...B.values()])}})()"); await ev('ui=null;title()'); await w(300); }
  await ev("LAB=null;labStart(labBy('age'))"); await w(300); await ev('ui=null'); await w(300);
  out.move=await ev(`(()=>{const r={};for(const [n,k,hold] of [['sword, walking','sword',0],['long gun, tapping','gun',1],['repeater, holding','rep',2]]){ if(!S.weps.includes(k))S.weps.push(k); S.wep=k; const p=G.p; p.x=320;p.z=850;p.st='go';p.ch=0;p.n=0; inp.x=0;inp.y=0;inp.atk=0;let d=0;for(let i=0;i<180;i++){const a=p.x,b=p.z; inp.x=(i%60<30)?1:-1; inp.atk=hold===2?1:0; if(hold===1&&p.st==='go')pressSword(); heroTick(inp); d+=Math.hypot(p.x-a,p.z-b);} r[n]=Math.round(d); inp.x=0;inp.atk=0;} return r;})()`).catch(e=>e.message.slice(0,200));
  out.errs=errs; await ctx.close(); return JSON.stringify(out); }
