const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
const m=process.argv[2]||'p';const ctx=await b.newContext(m==='p'?{...devices['iPhone 13']}:{viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8766/lab/brand/#music');await p.waitForTimeout(4000);
const fr=p.frames().find(f=>f.url().includes('lab/brand/music'));
await fr.evaluate(()=>window.__mpOpen('adventure'));await p.waitForTimeout(1500);
await p.screenshot({path:`/tmp/claude-0/s/282901471489/scratchpad/shots/aw-${m}-0.png`});
await fr.click('[data-in]');await p.waitForTimeout(6000);
const rf=p.frames().find(f=>f.url().includes('lab/brand/room'));
await rf.evaluate(()=>window.__room.act('door'));await p.waitForTimeout(9000);
await p.screenshot({path:`/tmp/claude-0/s/282901471489/scratchpad/shots/aw-${m}-1.png`});
for(const [t,n] of [[40,2],[86,3],[63,4]]){await p.evaluate(t=>{const a=[...document.querySelectorAll('audio')].find(x=>x.src.includes('adventure'));a.currentTime=t},t);await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/claude-0/s/282901471489/scratchpad/shots/aw-${m}-${n}.png`})}
console.log(await rf.evaluate(()=>{const v=document.querySelector('.avw video.film');return v&&{t:v.currentTime.toFixed(2),p:v.paused}}),await p.evaluate(()=>deck.time().toFixed(2)));
console.log(errs);await b.close()})();
