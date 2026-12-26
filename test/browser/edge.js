async (page0) => { const ctx=await page0.context().browser().newContext({viewport:{width:390,height:844},deviceScaleFactor:2}); const page=await ctx.newPage();
  await ctx.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  const errs=[],out=[]; page.on('pageerror',e=>errs.push(e.message)); const ev=s=>page.evaluate(s=>(0,eval)(s),s), w=ms=>page.waitForTimeout(ms);
  await page.goto('http://127.0.0.1:8792/index.html?'+Date.now()); await w(700); await ev("labStart(labBy('guns'))"); await w(300); for(let k=0;k<6&&await ev("!!(ui&&ui.k==='say')");k++){ await page.locator('#o .box').click(); await w(380);} await w(3000);
  await ev("ui=null;window.s9=foes().find(u=>KIND[u.k].shoot);G.u=G.u.filter(u=>!u.team||u===s9);tick=()=>{}"); out.push(await ev("hot()+'/'+!!s9"));
  for(const [n,x,z] of [['right',200,0],['left',-200,0],['behind',0,230],['ahead',0,-300],['near',30,-40]]){ await ev(`s9.x=G.p.x+${x};s9.z=G.p.z+${z}`); await w(200); out.push(n+':'+await ev("(e=>e.hidden?'hidden':[e.style.left,e.style.top,e.style.transform].join(' '))(document.querySelector('#edge'))")); if(n==='right') await page.screenshot({path:'/tmp/holdfast-shots/s_edge.png'}); }
  await ctx.close(); return JSON.stringify({out,errs}); }
