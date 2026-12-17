import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const base=process.env.SITE||'http://127.0.0.1:4196/'
const b=await chromium.launch({args:['--enable-gpu']})
await mkdir('screenshots/final',{recursive:true})
const results=[],issues=[]
try{
for(const [width,height] of [[1440,900],[1280,720],[1920,1080]]){
 const p=await b.newPage({viewport:{width,height}})
 p.on('console',m=>{if(['error','warning'].includes(m.type()))issues.push(m.text())})
 p.on('pageerror',e=>issues.push(e.message))
 p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
 await p.goto(base+'?qa')
 await p.waitForFunction(()=>window.journeyQA?.().world?.shown)
 await p.waitForTimeout(1850)
 const sample=async()=>p.evaluate(()=>{
   const state=journeyQA()
   return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,position:state.world.position,triggers:state.triggers,pins:document.querySelectorAll('.pin-spacer').length,opacity:+getComputedStyle(document.querySelector('.hero-copy')).opacity,active:state.world.shown}
 })
 const start=await sample()
 assert(start.active&&start.opacity===1&&start.overflow===0&&start.pins===2)
 await p.evaluate(()=>scrollTo(0,journeyQA().anchors[4]))
 await p.waitForFunction(()=>Math.abs(journeyQA().state.route-4)<.002)
 await p.waitForTimeout(500)
 if(width===1440)await p.screenshot({path:'screenshots/final/album.jpg',quality:90})
 await p.evaluate(()=>scrollTo(0,journeyQA().anchors[5]-innerHeight))
 await p.waitForFunction(()=>[...document.querySelectorAll('.print figure')].every(f=>f.querySelector('img').naturalWidth>0&&getComputedStyle(f).opacity==='1'))
 assert.equal(await p.locator('.print:visible').count(),16)
 await p.locator('.print').last().click()
 await p.locator('#viewer[open]').waitFor()
 await p.keyboard.press('Escape')
 await p.waitForTimeout(250)
 await p.locator('.brand').click()
 await p.waitForFunction(()=>scrollY===0&&journeyQA().state.progress===0)
 await p.waitForTimeout(450)
 const end=await sample()
 assert.deepEqual(start,end)
 await p.screenshot({path:'screenshots/final/home-'+width+'.jpg',quality:91})
 results.push(end)
 await p.close()
}
assert.deepEqual(issues,[])
}finally{
 await b.close()
 console.log({results,issues})
 await writeFile('reports/layers.json',JSON.stringify({results,issues},null,2))
}
