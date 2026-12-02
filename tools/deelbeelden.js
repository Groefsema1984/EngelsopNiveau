// Engels op Niveau © 2026 Op Niveau. Maakt og-afbeelding.jpg (1200x630, voor Google en social media) en play/store/feature-graphic.png
// (1024x500) in de huisstijl. Start eerst: python3 -m http.server 8765, dan: node tools/deelbeelden.js
const {chromium}=require('playwright');
const UIT=process.env.UIT||require('path').join(__dirname,'..');
const html=(w,h,kop,klein)=>`<!doctype html><html data-vak="engels"><head><meta charset="utf-8"><link rel="stylesheet" href="/huisstijl/op-niveau.css"><style>
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden}
.v{position:relative;width:${w}px;height:${h}px;box-sizing:border-box;padding:${Math.round(h*.13)}px ${Math.round(w*.07)}px;color:#fff;font-family:Montserrat,sans-serif}
.merk{display:flex;align-items:center;gap:${Math.round(h*.04)}px}.merk img.i{height:${Math.round(h*.19)}px}.merk img.w{height:${Math.round(h*.17)}px}
h1{font-weight:800;font-size:${kop}px;line-height:1.12;margin:${Math.round(h*.09)}px 0 0;max-width:${Math.round(w*.58)}px}
p{font-family:Lexend,sans-serif;font-size:${klein}px;color:#C9D2EA;margin:${Math.round(h*.05)}px 0 0;max-width:${Math.round(w*.5)}px}
.golf{position:absolute;right:0;bottom:${Math.round(h*.06)}px;width:${Math.round(w*.4)}px}
</style></head><body><div class="v on-raster"><div class="merk"><img class="w" src="/huisstijl/logo/woordmerk-engels-licht.svg"></div>
<h1>Engels oefenen van groep 3 tot vwo</h1><p>Luisteren, woorden, lezen, grammatica en spreken op je eigen niveau. Van pre-A1 tot C1.</p><img class="golf" src="/huisstijl/logo/golfpijl.svg"></div></body></html>`;
(async()=>{
  const b=await chromium.launch();
  for(const [w,h,kop,klein,f,type] of [[1200,630,54,24,'og-afbeelding.jpg','jpeg'],[1024,500,44,20,'play/store/feature-graphic.png','png']]){
    const p=await b.newPage({viewport:{width:w,height:h}});
    await p.route('http://127.0.0.1:8765/beeld.html',r=>r.fulfill({contentType:'text/html',body:html(w,h,kop,klein)}));
    await p.goto('http://127.0.0.1:8765/beeld.html'); await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(300);
    await p.screenshot(Object.assign({path:UIT+'/'+f,type},type==='jpeg'?{quality:90}:{})); await p.close();
  }
  await b.close(); console.log('klaar');
})();
