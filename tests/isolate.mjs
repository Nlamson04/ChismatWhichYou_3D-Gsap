// Diagnostic only. Each pass uses a new browser with one rendering path isolated.
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
const scenarios={
 current:'',
 tape:'.print figure:before{background:#ecd2ac88!important}',
 caption:'.print figcaption{will-change:auto!important}',
 split:'.print figure{will-change:transform,opacity,clip-path!important;transform-style:preserve-3d}.print img,.print figure div{will-change:transform}',
 shadow:'.print figure{box-shadow:none!important}',
 isolation:'.print{isolation:isolate}.print figure{isolation:isolate}.print figure div{will-change:opacity}',
}
const data={}
for(const key of process.argv.slice(2).length?process.argv.slice(2):Object.keys(scenarios)){
 const b=await chromium.launch({args:['--enable-gpu'],ignoreDefaultArgs:['--hide-scrollbars']})
 try{
 const p=await b.newPage({viewport:{width:1440,height:900}})
  await p.goto('http://127.0.0.1:4196/?qa')
 if(scenarios[key])await p.addStyleTag({content:scenarios[key]})
 await p.waitForFunction(()=>window.journeyQA?.().world?.shown)
 if(key==='decode')await p.evaluate(async()=>{for(const i of document.querySelectorAll('.print img')){i.loading='eager'; await i.decode()}})
 await p.waitForTimeout(1000)
 const r=await p.evaluate(async()=>{
   window.scrollTo(0,6400)
   await new Promise(r=>setTimeout(r,480))
   const d=[]
   let prev=0
   for(let i=0;i<95;i++){
    const t=await new Promise(requestAnimationFrame)
    if(prev && t-prev>28)d.push([scrollY,Math.round(t-prev)])
    prev=t;scrollTo(0,6400+(i+1)*47)
   }
   return d
 })
 data[key]=r; console.log(key,JSON.stringify(r));await writeFile('reports/extra/upgrade-probe.json',JSON.stringify(data,null,2))
 }finally{await b.close()}
}
